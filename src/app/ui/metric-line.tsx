/** Search metrics as spaced, self-describing facts. */
export default function MetricLine({
  metrics,
}: {
  metrics: { clicks: number; impressions: number; ctr: number; position: number };
}) {
  const format = new Intl.NumberFormat("en-US");
  return (
    <span className="meta flex flex-wrap gap-x-4">
      <span>{format.format(metrics.clicks)} clicks</span>
      <span>{format.format(metrics.impressions)} impressions</span>
      <span>{(metrics.ctr * 100).toFixed(2)}% CTR</span>
      <span>Position {metrics.position.toFixed(1)}</span>
    </span>
  );
}
