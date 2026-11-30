import { ExtensionContext } from "@foxglove/extension";
import { decode } from "fast-png";

type CompressedImage = {
  header: { stamp: unknown; frame_id: string; seq?: number };
  format: string;
  data: Uint8Array;
};

type Image = {
  header: CompressedImage["header"];
  height: number;
  width: number;
  encoding: string;
  is_bigendian: number;
  step: number;
  data: Uint8Array;
};

export function convert(message: CompressedImage): Image | undefined {
  const match = /^(16UC1|32FC1)\s*;\s*compressedDepth(?:\s+png)?\s*$/.exec(message.format);

  if (match == undefined) {
    return undefined;
  }

  const bytes = message.data;

  if (bytes.byteLength <= 12) {
    throw new Error("compressedDepth: truncated ConfigHeader or PNG payload");
  }

  const config = new DataView(bytes.buffer, bytes.byteOffset, 12);
  const png = decode(bytes.subarray(12));

  if (png.depth !== 16 || png.channels !== 1 || !(png.data instanceof Uint16Array)) {
    throw new Error("compressedDepth: expected a 16-bit grayscale PNG");
  }

  const encoding = match[1]!;
  const pixelSize = encoding === "16UC1" ? 2 : 4;
  const data = new Uint8Array(png.width * png.height * pixelSize);
  const output = new DataView(data.buffer);
  const a = config.getFloat32(4, true);
  const b = config.getFloat32(8, true);

  for (let i = 0; i < png.data.length; i++) {
    const value = png.data[i]!;

    if (encoding === "16UC1") {
      output.setUint16(i * 2, value, true);
    } else {
      output.setFloat32(i * 4, value === 0 ? NaN : a / (value - b), true);
    }
  }

  return {
    header: message.header,
    height: png.height,
    width: png.width,
    encoding,
    is_bigendian: 0,
    step: png.width * pixelSize,
    data,
  };
}

export function activate(extensionContext: ExtensionContext): void {
  for (const prefix of ["sensor_msgs/", "sensor_msgs/msg/"]) {
    extensionContext.registerMessageConverter({
      type: "schema",
      fromSchemaName: `${prefix}CompressedImage`,
      toSchemaName: `${prefix}Image`,
      converter: convert,
    });
  }
}
