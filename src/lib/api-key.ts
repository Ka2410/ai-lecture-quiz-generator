// مفتاح المستخدم (لو حطه) بيجي في هيدر. مفيش تسجيل له.
export function userKeyFrom(request: Request): string | undefined {
  const k = request.headers.get("x-gemini-key")?.trim();
  return k && k.length >= 10 && k.length < 200 ? k : undefined;
}
