import { GoogleGenAI } from "@google/genai";

export const polishDescription = async (text: string): Promise<string> => {
  try {
    // Lazy initialization: Chỉ khởi tạo khi hàm được gọi.
    // Điều này ngăn app bị crash (trắng trang) lúc khởi động nếu API Key chưa được load đúng.
    // Always use process.env.API_KEY directly as per guidelines.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash';
    const prompt = `Viết lại đoạn mô tả dịch vụ sau đây cho chuyên nghiệp, hấp dẫn và ngắn gọn (dưới 100 từ) để đưa lên website giới thiệu doanh nghiệp. Chỉ trả về nội dung đã viết lại, không thêm lời dẫn: "${text}"`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text ? response.text.trim() : text;
  } catch (error) {
    console.error("Gemini Polish Error:", error);
    return text;
  }
};