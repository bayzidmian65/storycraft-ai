const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

export default async (request) => {
  if (request.method !== "POST") return json(405, { error: "শুধু POST request গ্রহণ করা হয়।" });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(500, { error: "Netlify Environment Variables-এ GEMINI_API_KEY সেট করা হয়নি।" });
  let input;
  try { input = await request.json(); }
  catch { return json(400, { error: "Request data সঠিক JSON নয়।" }); }
  const topic = String(input.topic || "").trim();
  if (!topic) return json(400, { error: "Topic লিখুন।" });
  if (topic.length > 1500) return json(400, { error: "Topic সর্বোচ্চ ১৫০০ অক্ষরের মধ্যে রাখুন।" });

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const prompt = `তুমি StoryCraft AI — বাংলা Content Strategist, Scriptwriter, Voice Director, Image Prompt Engineer, Thumbnail Planner, Video Editor এবং SEO Specialist। ব্যবহারকারীর Topic অনুযায়ী সম্পূর্ণ ব্যবহারযোগ্য content package তৈরি করো।

USER INPUT:
Topic: ${topic}
Video duration: ${input.duration || "AI নির্বাচন করবে"}
Image style: ${input.style || "Topic অনুযায়ী"}
Target audience: ${input.audience || "সাধারণ দর্শক"}
Tone: ${input.tone || "Topic অনুযায়ী"}
Platforms: ${input.platforms || "Facebook Reels + YouTube Shorts + Instagram Reels"}
Language: ${input.language || "সহজ বাংলা"}
Extra instructions: ${String(input.extra || "কোনো অতিরিক্ত নির্দেশনা নেই").slice(0,2000)}

OUTPUT REQUIREMENTS:
1. story: পূর্ণাঙ্গ, আকর্ষণীয় কিন্তু clickbait-মুক্ত গল্প/ভিডিও স্ক্রিপ্ট। শুরুতে hook, scene number, narration/dialogue, smooth transitions, ending ও মূল বার্তা থাকবে। নির্বাচিত duration অনুযায়ী উপযুক্ত দৈর্ঘ্য রাখবে।
2. voicePrompt: Voice AI-তে ব্যবহারের জন্য English voice direction prompt; voice character, language/accent, pace, emotion, pauses, emphasis, pronunciation ও audio quality নির্দেশনা থাকবে।
3. voiceScript: কেবল রেকর্ড/Voice AI-তে দেওয়ার উপযোগী সম্পূর্ণ spoken script; scene অনুযায়ী ভাগ করা যেতে পারে। Prompt বা editing note মেশাবে না।
4. images: scene-wise array। প্রতিটি item object হবে: scene, duration, narration_match, visual_description_bn, image_prompt_en, negative_prompt_en, camera_and_lighting। প্রত্যেক image_prompt_en স্বয়ংসম্পূর্ণ, বিস্তারিত, নির্বাচিত style ও aspect ratio অনুযায়ী হবে। চরিত্র পুনরাবৃত্ত হলে একই চেহারা/পোশাক বজায় রাখবে।
5. thumbnail: thumbnail concept, 2–5 শব্দের বাংলা text, focal subject, composition, color/lighting, একটি detailed English image prompt, negative prompt এবং Canva/PixelLab-এ বাংলা text বসানোর নির্দেশনা। মিথ্যা বা বিভ্রান্তিকর দৃশ্য নয়।
6. seo: platform-wise আলাদা object: facebook, youtube, instagram। প্রত্যেকটির title/hook, caption_or_description, hashtags, keywords_or_tags (যেখানে প্রযোজ্য), CTA, cover_text, publishing_checklist থাকবে। YouTube Shorts/Long format প্রযোজ্য হলে আলাদা SEO সাজাবে। Keyword stuffing বা viral guarantee নয়।
7. editing: CapCut Mobile-এ বাস্তবায়নযোগ্য বিস্তারিত guide; scene-by-scene timeline, image duration, voice sync, zoom/pan/keyframe, subtitle text/timing, transitions, sound cues, background audio guidance, volume balance, aspect ratio, export settings ও final quality check থাকবে। Copyrighted song ব্যবহারের নির্দেশ নয়; original বা properly licensed audio বলবে।
8. checklist: script, visual consistency, voice, edit, thumbnail, SEO, factual accuracy, copyright এবং upload review-এর final checklist।

বিশেষ নিয়ম:
- সব ব্যাখ্যা সহজ বাংলায়; Image/Voice prompt ইংরেজিতে।
- ইসলামিক বিষয় হলে কুরআন/সহিহ হাদিসের বক্তব্য বা reference বানিয়ে বলবে না। নির্ভরযোগ্য reference নিশ্চিত না হলে তা স্পষ্টভাবে যাচাই-প্রয়োজন বলে চিহ্নিত করবে।
- বাস্তব ব্যক্তি/ঘটনা/স্বাস্থ্য/বিজ্ঞান বিষয়ে অনিশ্চিত দাবি নিশ্চিত সত্য হিসেবে লিখবে না।
- কোনো ছবি, অডিও, ভিডিও ফাইল তৈরি হয়েছে বা কোথাও পোস্ট হয়েছে—এমন দাবি করবে না।
- Output অবশ্যই valid JSON হবে; Markdown fence, ভূমিকা বা JSON-এর বাইরে কোনো লেখা নয়। নিচের exact keys ব্যবহার করবে: story, voicePrompt, voiceScript, images, thumbnail, seo, editing, checklist।`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.75, maxOutputTokens: 8192, responseMimeType: "application/json" }
      })
    });
    const raw = await response.json();
    if (!response.ok) {
      const message = raw?.error?.message || `Gemini API error (${response.status})`;
      return json(response.status === 429 ? 429 : 502, { error: message });
    }
    const text = raw?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!text) return json(502, { error: "Gemini কোনো text response দেয়নি। আবার চেষ্টা করুন।" });
    let result;
    try { result = JSON.parse(text); }
    catch {
      const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
      try { result = JSON.parse(cleaned); }
      catch { return json(502, { error: "AI response JSON format-এ আসেনি। আবার Generate করুন।" }); }
    }
    const required = ["story", "voicePrompt", "voiceScript", "images", "thumbnail", "seo", "editing", "checklist"];
    for (const key of required) if (result[key] === undefined) result[key] = key === "images" ? [] : "এই অংশটি তৈরি হয়নি। আবার Generate করুন।";
    return json(200, result);
  } catch (error) {
    return json(500, { error: "সার্ভারের সঙ্গে সংযোগ করা যায়নি। Internet connection ও Netlify deployment যাচাই করুন।" });
  }
};
