const pad = (n: number) => String(n).padStart(2, "0");

export const formatHour = (hour: number) => `${pad(hour)}:00`;

export const formatClock = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export const formatDate = (d: Date) =>
  `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} (${"일월화수목금토"[d.getDay()]})`;

export const formatTimeOfIso = (iso: string) => formatClock(new Date(iso));

export const formatNumber = (n: number) => n.toLocaleString("ko-KR");
