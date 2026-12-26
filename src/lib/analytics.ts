const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/;

export function gaMeasurementId(
  value: string | undefined = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
): string {
  const id = (value || "").trim();
  return GA_MEASUREMENT_ID.test(id) ? id : "";
}

export function shouldLoadGa(
  value: string | undefined = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
): boolean {
  return gaMeasurementId(value).length > 0;
}
