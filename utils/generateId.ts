/** 生成ID：时间戳(6位) + 随机字母(2位) + 随机数字(2位) */
export default function generateId(): string {
  // 获取时间戳后6位
  const timestamp = Date.now().toString().slice(-6);

  // 生成2位随机字母
  const letters = Array.from(
    { length: 2 },
    () => "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]
  ).join("");

  // 生成2位随机数字
  const numbers = Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, "0");

  return `${timestamp}${letters}${numbers}`;
}
