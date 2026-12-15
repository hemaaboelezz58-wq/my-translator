export async function handler(event) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const { text, from, to } = JSON.parse(event.body);
        const apiKey = process.env.GEMINI_API_KEY; // يُقرأ من إعدادات Netlify السرية

        if (!apiKey) {
            return { statusCode: 500, body: JSON.stringify({ error: 'مفتاح API غير مضبوط في السيرفر' }) };
        }

        const langNames = { en: 'الإنجليزية', ar: 'العربية', fr: 'الفرنسية', de: 'الألمانية' };
        const prompt = `أنت مترجم أكاديمي وعلمي محترف. ترجم النص التالي من ${langNames[from] || from} إلى ${langNames[to] || to}.
القواعد:
- حافظ على التنسيق الأصلي والفقرات.
- ترجم المعنى العلمي بدقة، واترك المصطلحات العلمية واللاتينية المتخصصة بين قوسين باللغة الإنجليزية بجانب ترجمتها العربية لتسهيل الفهم الدراسي.
- أرجع النص المترجم فقط بدون أي مقدمات أو تعليقات.

النص:
${text}`;

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.2 }
            })
        });

        const data = await response.json();
        if (data.error) {
            return { statusCode: 400, body: JSON.stringify({ error: data.error.message }) };
        }

        const translatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || text;
        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ translatedText })
        };
    } catch (error) {
        return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    }
}