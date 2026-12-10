import { parsePickedAssetMetadata } from "@/lib/photo-metadata";

describe("parsePickedAssetMetadata", () => {
  it("returns nulls for missing exif", () => {
    expect(parsePickedAssetMetadata(undefined)).toEqual({ capturedAt: null });
    expect(parsePickedAssetMetadata({})).toEqual({ capturedAt: null });
  });

  it("applies OffsetTimeOriginal", () => {
    const r = parsePickedAssetMetadata({
      DateTimeOriginal: "2024:03:05 14:30:10",
      OffsetTimeOriginal: "+02:00",
    });
    expect(r.capturedAt?.toISOString()).toBe("2024-03-05T12:30:10.000Z");
  });

  it("treats a date without offset as local time", () => {
    const r = parsePickedAssetMetadata({
      DateTimeOriginal: "2024:03:05 14:30:10",
    });
    expect(r.capturedAt).toEqual(new Date(2024, 2, 5, 14, 30, 10));
  });

  it("falls back to DateTimeDigitized and rejects garbage", () => {
    expect(
      parsePickedAssetMetadata({ DateTimeDigitized: "2024:01:02 03:04:05" })
        .capturedAt,
    ).toEqual(new Date(2024, 0, 2, 3, 4, 5));
    expect(
      parsePickedAssetMetadata({ DateTimeOriginal: "nonsense" }).capturedAt,
    ).toBeNull();
  });

  it("reads signed GPS values", () => {
    expect(
      parsePickedAssetMetadata({ GPSLatitude: -23.5, GPSLongitude: -46.6 }),
    ).toMatchObject({ latitude: -23.5, longitude: -46.6 });
  });

  it("applies S and W refs to magnitudes", () => {
    expect(
      parsePickedAssetMetadata({
        GPSLatitude: 23.5,
        GPSLatitudeRef: "S",
        GPSLongitude: 46.6,
        GPSLongitudeRef: "W",
      }),
    ).toMatchObject({ latitude: -23.5, longitude: -46.6 });
    expect(
      parsePickedAssetMetadata({
        GPSLatitude: 10,
        GPSLatitudeRef: "N",
        GPSLongitude: 20,
        GPSLongitudeRef: "E",
      }),
    ).toMatchObject({ latitude: 10, longitude: 20 });
  });

  it("omits location when incomplete or out of range", () => {
    expect(parsePickedAssetMetadata({ GPSLatitude: 10 })).toEqual({
      capturedAt: null,
    });
    expect(
      parsePickedAssetMetadata({ GPSLatitude: 91, GPSLongitude: 0 }),
    ).toEqual({ capturedAt: null });
  });
});
