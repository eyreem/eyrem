/** Far from UTC, so that a day or an hour read on the wrong clock fails on every computer. */
export default function setTimeZone() {
  process.env.TZ = 'America/New_York';
}
