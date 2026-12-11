/** SVG <text> ichida darajani haqiqiy yuqori indeks ko'rinishida chizadi: 2^143. Matn oxirida ishlatiladi. */
export function SvgPow({ base = "2", exp, prefix = "" }: { base?: string; exp: number | string; prefix?: string }) {
  return (
    <>
      {prefix}
      {base}
      <tspan dy={-5} fontSize="0.78em">
        {exp}
      </tspan>
    </>
  );
}
