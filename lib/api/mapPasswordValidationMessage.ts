export function mapPasswordValidationMessage(
  field: string,
  message: string,
): string {
  if (field === "current_password" && message.includes("invalid")) {
    return "現在のパスワードが正しくありません";
  }
  if (field === "password" && message.includes("blank")) {
    return "パスワードは必須です";
  }
  if (field === "password" && message.includes("too short")) {
    return "パスワードは8文字以上で入力してください";
  }
  if (field === "password" && message.includes("letters and numbers")) {
    return "パスワードは英字と数字を両方含めてください";
  }
  return message;
}
