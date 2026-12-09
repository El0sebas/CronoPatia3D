import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { Capa, Enfermedad, Estructura, IdNivel } from '../datos/tipos';
import type { ProblemaDatos } from '../datos/validar';
import { vestir } from './apariencia';

export interface ModelosCargados {
  /** Un grupo por nivel, con todos sus modelos. */
  niveles: Map<IdNivel, THREE.Group>;
  /** Clips de animación de cada nivel (los usan los efectos). */
  animaciones: Map<IdNivel, THREE.AnimationClip[]>;
  /** Archivos que no cargaron: su nivel muestra "Vista no disponible" (spec §13). */
  fallidos: string[];
}

let cargador: GLTFLoader | null = null;
const gltf = () => (cargador ??= new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/decodificadores/')));

/** Capa de cada parte: en el cuerpo, por el archivo (cuerpo-<capa>.glb); en lo demás, por el catálogo. */
export function asignarCapas(raiz: THREE.Object3D, archivo: string, catalogo: Estructura[]) {
  const capaArchivo = /cuerpo-([a-z]+)\.glb$/.exec(archivo)?.[1] as Capa | undefined;
  const capas = new Map(catalogo.map((e) => [e.id, e.capa]));
  raiz.traverse((o) => {
    const capa = capaArchivo ?? capas.get(o.name) ?? (o.parent?.userData.capa as Capa | undefined);
    if (capa) o.userData.capa = capa;
  });
}

/** Cada parte recibe su propio material: los efectos y las capas cambian una parte sin tocar las demás. */
export function materialesPropios(raiz: THREE.Object3D) {
  raiz.traverse((o) => {
    if (o instanceof THREE.Mesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
}

/**
 * Carga los GLB de cada nivel. Todos los niveles comparten el mundo (el corazón está dentro del cuerpo), así
 * que un archivo que nombran varios niveles se descarga una vez y aparece una sola vez, en el primero.
 */
export async function cargarModelos(
  enfermedad: Enfermedad,
  base: string,
  catalogo: Estructura[],
  alProgreso: (hechos: number, total: number) => void = () => {},
): Promise<ModelosCargados> {
  const archivos = [...new Set(enfermedad.niveles.flatMap((n) => n.modelos))];
  const cargados = new Map<string, GLTF>();
  const fallidos: string[] = [];
  let hechos = 0;
  await Promise.all(
    archivos.map(async (archivo) => {
      try {
        cargados.set(archivo, await gltf().loadAsync(base + archivo));
      } catch {
        fallidos.push(archivo);
      }
      alProgreso(++hechos, archivos.length);
    }),
  );
  const niveles = new Map<IdNivel, THREE.Group>();
  const animaciones = new Map<IdNivel, THREE.AnimationClip[]>();
  const puestos = new Set<string>();
  for (const nivel of enfermedad.niveles) {
    const grupo = new THREE.Group();
    grupo.name = nivel.id;
    for (const archivo of nivel.modelos) {
      const cargado = cargados.get(archivo);
      if (!cargado || puestos.has(archivo)) continue;
      puestos.add(archivo);
      const copia = cargado.scene.clone();
      asignarCapas(copia, archivo, catalogo);
      materialesPropios(copia);
      vestir(copia);
      // El cuerpo es el contexto de los demás niveles: de cerca se atenúa (capas.ts, apartarContexto).
      if (nivel.id === 'cuerpo') copia.traverse((o) => (o.userData.contexto = true));
      grupo.add(copia);
      animaciones.set(nivel.id, [...(animaciones.get(nivel.id) ?? []), ...cargado.animations]);
    }
    niveles.set(nivel.id, grupo);
  }
  return { niveles, animaciones, fallidos };
}

/** Libera geometrías, materiales y texturas al cambiar de enfermedad (RF-01). */
export function liberar(raiz: THREE.Object3D) {
  raiz.removeFromParent();
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const material of [o.material].flat() as THREE.Material[]) {
      for (const valor of Object.values(material)) if (valor instanceof THREE.Texture) valor.dispose();
      material.dispose();
    }
  });
}

/**
 * Lo que los datos piden del modelo y no está: nodos, deformaciones, clips y caminos (spec §13, CP-12).
 * Si un modelo no cargó, no se revisa: ese nivel ya muestra "Vista no disponible".
 */
export function revisarModelos(enfermedad: Enfermedad, m: ModelosCargados): ProblemaDatos[] {
  if (m.fallidos.length) return [];
  const nombres = new Set<string>();
  const morphs = new Set<string>();
  for (const grupo of m.niveles.values()) {
    grupo.traverse((o) => {
      nombres.add(o.name);
      if (o instanceof THREE.Mesh) Object.keys(o.morphTargetDictionary ?? {}).forEach((k) => morphs.add(k));
    });
  }
  const clips = new Set([...m.animaciones.values()].flat().map((c) => c.name));
  const problemas: ProblemaDatos[] = [];
  const mal = (elemento: string, detalle: string) => problemas.push({ elemento, regla: 'parte del modelo', detalle });
  for (const e of enfermedad.efectos) {
    const p = e.parametros ?? {};
    if (e.tipo === 'particulas') {
      if (!nombres.has(`${p.camino}_00`)) mal(`Efecto ${e.clave}`, `el camino ${p.camino} (${p.camino}_00…) no está en el modelo`);
    } else if (!nombres.has(e.nodo)) mal(`Efecto ${e.clave}`, `el nodo ${e.nodo} no está en el modelo`);
    if (e.tipo === 'morph' && !morphs.has(String(p.morph))) mal(`Efecto ${e.clave}`, `la deformación ${p.morph} no está en el modelo`);
    if (e.tipo === 'animacion' && !clips.has(String(p.clip))) mal(`Efecto ${e.clave}`, `el clip ${p.clip} no está en el modelo`);
  }
  for (const id of enfermedad.estructuras) if (!nombres.has(id)) mal(`Estructura ${id}`, 'no está en el modelo');
  return problemas;
}
