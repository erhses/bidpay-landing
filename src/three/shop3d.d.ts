export interface ShopState {
  /** What the camera attends to: the whole shop, the pay stand, the shop's page in the app, or coins stacking up. */
  view: 'home' | 'qr' | 'app' | 'sales';
  /** What stands on the roof (an id from goods.js). */
  good: string;
  /** The name on the sign. */
  sign: string;
  /** 2 adds an upper floor. */
  floors: number;
  /** All branches, this one included; up to four more are shown. */
  branches: number;
  night: boolean;
  /** At night: 1 lights the window and the street lamps and wakes the cat, 2 also the sign and upstairs, 3 also the festoon and the doorway. */
  lights: number;
  /** Opens the door and throws coins. */
  open: boolean;
}

export interface ShopApi {
  set(next: Partial<ShopState>): void;
  start(): void;
  stop(): void;
  point(x: number, y: number): void;
  pose(next: Partial<ShopState>): void;
  fit(): void;
  dispose(): void;
}

export interface ShopOptions {
  /** Font family list for the sign. */
  font?: string;
  /** The loaded app icon, printed on the pay stand. */
  logo?: HTMLImageElement;
  /** On the sign until the visitor types a name. */
  sign?: string;
  /** The QR code on the stand: one string of 0 and 1 per row. */
  qr?: string[];
  /** Keep the drawing buffer, to save a frame as an image. */
  keep?: boolean;
}

export default function shopScene(canvas: HTMLCanvasElement, options?: ShopOptions): ShopApi;
