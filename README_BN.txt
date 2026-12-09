STORYCRAFT AI — LIVE VERSION
============================

এই সংস্করণে Topic লিখে Generate চাপলে Gemini AI সরাসরি Story, Voice Prompt, Voice Script, Scene-wise Image Prompts, Thumbnail Prompt, platform-wise SEO এবং CapCut Editing Guideline তৈরি করবে। প্রতিটি Section আলাদা করে Copy করা যাবে।

গুরুত্বপূর্ণ:
- এটি ছবি/অডিও/ভিডিও ফাইল তৈরি করে না।
- এটি Facebook/YouTube/Instagram-এ নিজে থেকে পোস্ট করে না।
- Gemini API Key HTML-এ রাখা হয়নি; Netlify Environment Variable-এ রাখতে হবে।
- Gemini API-তে Free tier/usage quota/availability Google-এর নীতির ওপর নির্ভরশীল; সম্পূর্ণ unlimited free নয়।

DEPLOY করার ধাপ:
1. ZIP ফাইল Extract করুন।
2. Netlify account-এ Login করে Add new site > Deploy manually ব্যবহার করলে Function deploy নাও হতে পারে; তাই GitHub-এ এই folder-এর files upload করে Netlify-তে Add new project > Import from Git ব্যবহার করুন।
3. Netlify-তে site deploy হলে Site configuration > Environment variables (বা Project configuration > Environment variables) খুলুন।
4. Add variable দিন:
   Key: GEMINI_API_KEY
   Value: আপনার Google AI Studio থেকে তৈরি Gemini API Key
5. (ঐচ্ছিক) আরেকটি variable:
   Key: GEMINI_MODEL
   Value: gemini-3.8-flash
6. Save করুন এবং Deploys থেকে Trigger deploy > Clear cache and deploy site দিন।
7. Deploy শেষ হলে সাইট খুলে Topic লিখে Generate পরীক্ষা করুন।

API KEY নিরাপত্তা:
- API Key কাউকে পাঠাবেন না এবং HTML/JavaScript ফাইলে লিখবেন না।
- Netlify Environment Variable-এ রাখুন।
- অস্বাভাবিক ব্যবহার/খরচ/কোটা Google AI Studio-তে নজর রাখুন।

LOCAL TEST:
সাধারণভাবে index.html ডাবল ক্লিক করে খুললে backend function কাজ করবে না। Netlify CLI দিয়ে `netlify dev` চালিয়ে local test করতে হয়; নতুন ব্যবহারকারীর জন্য আগে Netlify-তে deploy করে পরীক্ষা করাই সহজ।
