export type PickedPhotoMetadata = {
  capturedAt: Date | null;
  latitude?: number;
  longitude?: number;
};

type Exif = Record<string, unknown> | null | undefined;

const EXIF_DATE = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/;
const EXIF_OFFSET = /^([+-])(\d{2}):?(\d{2})$/;

function parseExifDate(value: unknown, offset: unknown): Date | null {
  if (typeof value !== "string") {
    return null;
  }
  const m = EXIF_DATE.exec(value.trim());
  if (!m) {
    return null;
  }
  const [year, month, day, hour, minute, second] = m.slice(1).map(Number);
  const o = typeof offset === "string" ? EXIF_OFFSET.exec(offset.trim()) : null;
  let date: Date;
  if (o) {
    const offsetMinutes =
      (o[1] === "-" ? -1 : 1) * (Number(o[2]) * 60 + Number(o[3]));
    date = new Date(
      Date.UTC(year, month - 1, day, hour, minute, second) -
        offsetMinutes * 60_000,
    );
  } else {
    date = new Date(year, month - 1, day, hour, minute, second);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

function toNumber(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

function parseCoordinate(
  value: unknown,
  ref: unknown,
  negativeRef: string,
  limit: number,
): number | null {
  const n = toNumber(value);
  if (n === null) {
    return null;
  }
  const signed =
    typeof ref === "string" && ref.trim().toUpperCase() === negativeRef
      ? -Math.abs(n)
      : n;
  return Math.abs(signed) <= limit ? signed : null;
}

/** Reads capture time and GPS coordinates from a picked asset's EXIF. */
export function parsePickedAssetMetadata(exif: Exif): PickedPhotoMetadata {
  if (!exif || typeof exif !== "object") {
    return { capturedAt: null };
  }

  const capturedAt =
    parseExifDate(exif.DateTimeOriginal, exif.OffsetTimeOriginal) ??
    parseExifDate(exif.DateTimeDigitized, exif.OffsetTimeDigitized);

  const latitude = parseCoordinate(
    exif.GPSLatitude,
    exif.GPSLatitudeRef,
    "S",
    90,
  );
  const longitude = parseCoordinate(
    exif.GPSLongitude,
    exif.GPSLongitudeRef,
    "W",
    180,
  );

  if (latitude === null || longitude === null) {
    return { capturedAt };
  }
  return { capturedAt, latitude, longitude };
}
