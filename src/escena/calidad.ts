export type Calidad = 'alta' | 'basica';

/**
 * Avisa cuando los fps llevan 3 s por debajo de 30 (RNF-01, CP-20). Mide por ventanas de medio segundo
 * para no reaccionar a un solo fotograma lento; una ventana rápida reinicia la cuenta.
 */
export class VigilanteFps {
  private ventana = 0;
  private cuadros = 0;
  private lento = 0;

  constructor(private minimo = 30, private espera = 3, private largoVentana = 0.5) {}

  /** Con el tiempo real del fotograma, sin el tope PASO_MAXIMO; devuelve true una vez, al cumplirse la espera. */
  medir(pasoReal: number): boolean {
    this.ventana += pasoReal;
    this.cuadros++;
    if (this.ventana < this.largoVentana) return false;
    const fps = this.cuadros / this.ventana;
    this.lento = fps < this.minimo ? this.lento + this.ventana : 0;
    this.ventana = this.cuadros = 0;
    if (this.lento < this.espera) return false;
    this.lento = -Infinity; // no vuelve a avisar: la calidad no sube sola
    return true;
  }
}
