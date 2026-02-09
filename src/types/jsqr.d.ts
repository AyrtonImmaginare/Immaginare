declare module "jsqr" {
  export type JsQrLocationPoint = { x: number; y: number };

  export type JsQrCode = {
    data: string;
    location: {
      topLeftCorner: JsQrLocationPoint;
      topRightCorner: JsQrLocationPoint;
      bottomLeftCorner: JsQrLocationPoint;
      bottomRightCorner: JsQrLocationPoint;
    };
  };

  export default function jsQR(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    options?: unknown,
  ): JsQrCode | null;
}

