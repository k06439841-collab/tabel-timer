/* ==========================================================================
   BATCOMPUTER AI NUTRITIONIST — Conversational Food & Photo Calorie Engine
   Supports Real Multimodal Gemini AI Chat (Text + Photo) + Smart Offline Coach
   © 2026 Kareem Hesham
   ========================================================================== */

(function (global) {
  'use strict';

  // Curated Egyptian & Gym Meals for Photo Matching
  const MEAL_CATALOG = [
    {
      id: 'chicken_rice',
      title: 'صدور فراخ مشوية مع أرز وسلطة',
      calories: 640,
      protein: 52,
      carbs: 62,
      fat: 14,
      profile: { warm: 0.45, green: 0.2, pale: 0.35, dark: 0.1 },
      items: [
        { name: 'صدور فراخ مشوية', portion: '200 جم', calories: 330, protein: 46 },
        { name: 'أرز أبيض / بسمتي', portion: '180 جم مطبوخ', calories: 235, protein: 4 },
        { name: 'سلطة خضراء', portion: 'طبق متوسط', calories: 75, protein: 2 }
      ],
      note: 'وجبة جيم مثالية عالية البروتين ومتوازنة الكارب قبل أو بعد التمرين.'
    },
    {
      id: 'eggs_oats',
      title: 'بيض مع شوفان أو خبز بلدي',
      calories: 520,
      protein: 34,
      carbs: 54,
      fat: 17,
      profile: { warm: 0.55, green: 0.05, pale: 0.38, dark: 0.08 },
      items: [
        { name: 'بيض مسلوق أو أومليت', portion: '3 بيضات', calories: 225, protein: 19 },
        { name: 'شوفان باللبن أو خبز بلدي', portion: '70 جم / رغيف', calories: 255, protein: 12 },
        { name: 'جبنة قريش / إضافات', portion: '50 جم', calories: 40, protein: 3 }
      ],
      note: 'فطار ممتاز لبداية اليوم بتركيز وطاقة ثابتة.'
    },
    {
      id: 'meat_steak',
      title: 'لحم مشوي / كفتة مع أرز أو بطاطس',
      calories: 720,
      protein: 48,
      carbs: 52,
      fat: 30,
      profile: { warm: 0.35, green: 0.1, pale: 0.2, dark: 0.45 },
      items: [
        { name: 'لحم مشوي أو كفتة', portion: '200 جم', calories: 460, protein: 42 },
        { name: 'أرز أو بطاطس مشوية', portion: '180 جم', calories: 220, protein: 5 },
        { name: 'سلطة / طحينة خفيفة', portion: 'معلقة', calories: 40, protein: 1 }
      ],
      note: 'بروتين عالي جداً وغني بالحديد والكرياتين الطبيعي للعضلات.'
    },
    {
      id: 'salad_bowl',
      title: 'طبق سلطة خضراء بالبروتين',
      calories: 380,
      protein: 32,
      carbs: 24,
      fat: 16,
      profile: { warm: 0.12, green: 0.55, pale: 0.18, dark: 0.1 },
      items: [
        { name: 'خضار وسلطة متنوعة', portion: 'طبق كبير', calories: 90, protein: 3 },
        { name: 'دجاج مشوي أو تونة', portion: '150 جم', calories: 220, protein: 28 },
        { name: 'زيت زيتون وصوص خفيف', portion: 'معلقة صغيرة', calories: 70, protein: 1 }
      ],
      note: 'وجبة خفيفة ممتازة للتنشيف وحرق الدهون مع الحفاظ على العضل.'
    },
    {
      id: 'tuna_potato',
      title: 'تونة مصفاة مع بطاطس وسلطة',
      calories: 490,
      protein: 44,
      carbs: 48,
      fat: 11,
      profile: { warm: 0.3, green: 0.12, pale: 0.48, dark: 0.12 },
      items: [
        { name: 'تونة قطع مصفاة من الزيت', portion: 'علبة 160 جم', calories: 210, protein: 38 },
        { name: 'بطاطس مسلوقة أو مشوية', portion: '220 جم', calories: 230, protein: 5 },
        { name: 'خضار / ليمون', portion: 'طبق صغير', calories: 50, protein: 1 }
      ],
      note: 'وجبة بعد التمرين سريعة الامتصاص ومنخفضة الدهون.'
    },
    {
      id: 'pasta_chicken',
      title: 'مكرونة بالصلصة مع فراخ أو لحم',
      calories: 760,
      protein: 40,
      carbs: 92,
      fat: 22,
      profile: { warm: 0.62, green: 0.08, pale: 0.2, dark: 0.2 },
      items: [
        { name: 'مكرونة مطبوخة بالصلصة', portion: '250 جم', calories: 420, protein: 12 },
        { name: 'قطع دجاج أو لحم مفروم', portion: '150 جم', calories: 280, protein: 28 },
        { name: 'زيت طهي / جبن', portion: 'كمية متوسطة', calories: 60, protein: 0 }
      ],
      note: 'كارب عالي يعوض الجليكوجين بقوة — ممتاز لأيام التمرين الشاق.'
    },
    {
      id: 'fast_food',
      title: 'برجر / ساندوتش وجبة سريعة',
      calories: 860,
      protein: 34,
      carbs: 78,
      fat: 44,
      profile: { warm: 0.58, green: 0.08, pale: 0.14, dark: 0.35 },
      items: [
        { name: 'ساندوتش برجر / شاورما كبير', portion: 'قطعة واحدة', calories: 580, protein: 30 },
        { name: 'بطاطس محمرة أو صوص', portion: 'حصة متوسطة', calories: 280, protein: 4 }
      ],
      note: 'سعرات ودهون عالية — احسبها ضمن سعرات يومك وحاول تزود البروتين في باقي الوجبات.'
    }
  ];

  // Offline Egyptian & Gym Food Nutrition Database (per 100g or per standard unit)
  const FOOD_DB = [
    { name: 'صدور فراخ مشوية', keys: ['صدور فراخ', 'فراخ مشوية', 'فراخ', 'دجاج', 'بانيه', 'chicken'], mode: 'gram', defaultAmt: 150, per100: { cal: 165, p: 31, c: 0, f: 3.6 } },
    { name: 'لحمة مشوية / ستيك', keys: ['لحمة', 'لحم', 'ستيك', 'كفتة', 'كباب', 'beef', 'steak'], mode: 'gram', defaultAmt: 150, per100: { cal: 230, p: 26, c: 0, f: 14 } },
    { name: 'سمك مشوي / بلطي', keys: ['سمك', 'بلطي', 'سلمون', 'fish', 'salmon'], mode: 'gram', defaultAmt: 200, per100: { cal: 145, p: 24, c: 0, f: 5 } },
    { name: 'تونة مصفاة', keys: ['تونة', 'تونه', 'tuna'], mode: 'unit', unitLabel: 'علبة', defaultAmt: 1, perUnit: { cal: 190, p: 36, c: 0, f: 4 } },
    { name: 'بيض', keys: ['بيضات', 'بيضتين', 'بيضة', 'بيضه', 'بيض', 'أومليت', 'اومليت', 'egg'], mode: 'unit', unitLabel: 'بيضة', defaultAmt: 3, perUnit: { cal: 75, p: 6.3, c: 0.6, f: 5 } },
    { name: 'أرز مطبوخ', keys: ['أرز', 'ارز', 'رز', 'بسمتي', 'rice'], mode: 'gram', defaultAmt: 180, per100: { cal: 130, p: 2.7, c: 28, f: 0.3 } },
    { name: 'مكرونة مطبوخة', keys: ['مكرونة', 'مكرونه', 'باستا', 'pasta'], mode: 'gram', defaultAmt: 200, per100: { cal: 158, p: 5.5, c: 31, f: 1.1 } },
    { name: 'شوفان', keys: ['شوفان', 'oats', 'oat'], mode: 'gram', defaultAmt: 70, per100: { cal: 380, p: 13.5, c: 66, f: 6.5 } },
    { name: 'بطاطس مسلوقة / مشوية', keys: ['بطاطس', 'بطاطا', 'potato'], mode: 'gram', defaultAmt: 200, per100: { cal: 90, p: 2, c: 20, f: 0.2 } },
    { name: 'عيش بلدي', keys: ['عيش بلدي', 'رغيف', 'عيش', 'خبز', 'توست', 'bread'], mode: 'unit', unitLabel: 'رغيف', defaultAmt: 1, perUnit: { cal: 240, p: 8, c: 48, f: 1.5 } },
    { name: 'جبنة قريش', keys: ['جبنة قريش', 'جبنه قريش', 'قريش', 'جبنة', 'جبنه', 'cottage'], mode: 'gram', defaultAmt: 120, per100: { cal: 98, p: 14, c: 3.4, f: 3.5 } },
    { name: 'زبادي يوناني / بلدي', keys: ['زبادي', 'لبن رايب', 'yogurt'], mode: 'unit', unitLabel: 'علبة', defaultAmt: 1, perUnit: { cal: 130, p: 14, c: 8, f: 4 } },
    { name: 'لبن / حليب', keys: ['لبن', 'حليب', 'milk'], mode: 'unit', unitLabel: 'كوب', defaultAmt: 1, perUnit: { cal: 135, p: 8, c: 12, f: 6 } },
    { name: 'واي بروتين (سكوب)', keys: ['واي', 'بروتين شيك', 'سكوب', 'whey'], mode: 'unit', unitLabel: 'سكوب', defaultAmt: 1, perUnit: { cal: 120, p: 24, c: 3, f: 1.5 } },
    { name: 'فول مدمس', keys: ['فول', 'foul'], mode: 'unit', unitLabel: 'طبق', defaultAmt: 1, perUnit: { cal: 260, p: 15, c: 38, f: 5 } },
    { name: 'طعمية / فلافل', keys: ['طعمية', 'طعميه', 'فلافل', 'falafel'], mode: 'unit', unitLabel: 'قرص', defaultAmt: 3, perUnit: { cal: 95, p: 4, c: 9, f: 5 } },
    { name: 'كشري مصري', keys: ['كشري', 'koshary'], mode: 'unit', unitLabel: 'طبق', defaultAmt: 1, perUnit: { cal: 680, p: 20, c: 118, f: 14 } },
    { name: 'شاورما', keys: ['شاورما', 'شاورمه', 'shawarma'], mode: 'unit', unitLabel: 'ساندوتش', defaultAmt: 1, perUnit: { cal: 540, p: 32, c: 46, f: 24 } },
    { name: 'برجر', keys: ['برجر', 'burger'], mode: 'unit', unitLabel: 'ساندوتش', defaultAmt: 1, perUnit: { cal: 590, p: 31, c: 44, f: 32 } },
    { name: 'بيتزا', keys: ['بيتزا', 'pizza'], mode: 'unit', unitLabel: 'شريحة', defaultAmt: 2, perUnit: { cal: 285, p: 12, c: 35, f: 11 } },
    { name: 'موز', keys: ['موزة', 'موزه', 'موز', 'banana'], mode: 'unit', unitLabel: 'حبة', defaultAmt: 1, perUnit: { cal: 105, p: 1.3, c: 27, f: 0.3 } },
    { name: 'تفاح', keys: ['تفاحة', 'تفاحه', 'تفاح', 'apple'], mode: 'unit', unitLabel: 'حبة', defaultAmt: 1, perUnit: { cal: 95, p: 0.5, c: 25, f: 0.3 } },
    { name: 'تمر', keys: ['تمر', 'بلح', 'dates'], mode: 'unit', unitLabel: 'حبة', defaultAmt: 3, perUnit: { cal: 25, p: 0.2, c: 6.5, f: 0 } },
    { name: 'زبدة فول سوداني', keys: ['فول سوداني', 'سوداني', 'peanut'], mode: 'unit', unitLabel: 'معلقة', defaultAmt: 1, perUnit: { cal: 95, p: 4, c: 3, f: 8 } },
    { name: 'سلطة خضراء', keys: ['سلطة', 'سلطه', 'خيار', 'خضار', 'salad'], mode: 'unit', unitLabel: 'طبق', defaultAmt: 1, perUnit: { cal: 65, p: 2, c: 11, f: 1.5 } },
    { name: 'قهوة سادة / نسكافيه', keys: ['قهوة', 'قهوه', 'نسكافيه', 'إسبريسو', 'coffee'], mode: 'unit', unitLabel: 'كوب', defaultAmt: 1, perUnit: { cal: 15, p: 0.5, c: 2, f: 0 } }
  ];

  /* Compress image to JPEG base64 + lightweight chat thumbnail */
  function prepareImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('الملف ليس صورة صالحة'));
        img.onload = () => {
          const maxDim = 960;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
          const base64 = dataUrl.split(',')[1];
          const colorStats = extractColorStats(ctx, width, height);

          // Small thumbnail (~240px) for lightweight localStorage chat history
          const tMax = 240;
          const tRatio = Math.min(1, tMax / Math.max(width, height));
          const tCanvas = document.createElement('canvas');
          tCanvas.width = Math.max(1, Math.round(width * tRatio));
          tCanvas.height = Math.max(1, Math.round(height * tRatio));
          tCanvas.getContext('2d').drawImage(canvas, 0, 0, tCanvas.width, tCanvas.height);
          const thumbUrl = tCanvas.toDataURL('image/jpeg', 0.72);

          resolve({ dataUrl, thumbUrl, base64, mimeType: 'image/jpeg', width, height, colorStats });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function extractColorStats(ctx, width, height) {
    const sampleSize = 64;
    const tmp = document.createElement('canvas');
    tmp.width = sampleSize;
    tmp.height = sampleSize;
    const tctx = tmp.getContext('2d');
    const sx = width * 0.15;
    const sy = height * 0.15;
    tctx.drawImage(ctx.canvas, sx, sy, width * 0.7, height * 0.7, 0, 0, sampleSize, sampleSize);

    const data = tctx.getImageData(0, 0, sampleSize, sampleSize).data;
    let warm = 0;
    let green = 0;
    let pale = 0;
    let dark = 0;
    const total = sampleSize * sampleSize;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < 72) dark++;
      else if (lum > 185 && Math.abs(r - g) < 28 && Math.abs(g - b) < 32) pale++;
      else if (g > r * 1.06 && g > b * 1.08) green++;
      else if (r > b * 1.15) warm++;
    }

    return { warm: warm / total, green: green / total, pale: pale / total, dark: dark / total };
  }

  /* ------------------------------------------------------------------------
     1. Real Multimodal Gemini AI Chat (Text + Food Photos)
     ------------------------------------------------------------------------ */
  async function chatWithGemini({ text, image, history = [], apiKey }) {
    const systemPrompt = [
      'أنت مدرب تغذية رياضية وخبير سعرات ذكي تتحدث باللهجة المصرية الودودة والمختصرة.',
      'تستطيع الدردشة في أي سؤال عن التغذية أو الجيم أو الدايت، وتحليل أي صورة طعام يرسلها المستخدم وحساب سعراتها وماكروزها.',
      'أرجع دائماً JSON صالح فقط بدون أي نص خارج الـ JSON وبدون markdown:',
      '{',
      '  "reply": "ردك الودود والمفيد للمستخدم باللهجة المصرية (جملتين إلى 4 جمل واضحة)",',
      '  "meal": null OR {',
      '    "title": "اسم الوجبة بالعربي بشكل مختصر",',
      '    "calories": 550,',
      '    "protein": 42,',
      '    "carbs": 48,',
      '    "fat": 16,',
      '    "items": [{"name": "اسم الصنف", "portion": "الكمية", "calories": 300, "protein": 35}],',
      '    "note": "نصيحة سريعة عن الوجبة للجيم والدايت"',
      '  }',
      '}',
      'مهم: املأ كائن "meal" فقط إذا أرسل المستخدم صورة طعام أو طلب حساب سعرات/ماكروز أكلة محددة أو اقتراح وجبة محددة؛ وإلا اجعل "meal": null.'
    ].join('\n');

    const contents = [];
    // Include last 6 turns of text context
    history.slice(-6).forEach((m) => {
      if (!m.text) return;
      contents.push({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }]
      });
    });

    const userParts = [];
    userParts.push({
      text: text || 'احسبلي السعرات والبروتين والكارب والدهون في صورة الطبق دي بالتفصيل.'
    });
    if (image && image.base64) {
      userParts.push({
        inline_data: { mime_type: image.mimeType || 'image/jpeg', data: image.base64 }
      });
    }
    contents.push({ role: 'user', parts: userParts });

    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let lastError = null;

    for (const model of models) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.35,
              responseMimeType: 'application/json'
            }
          })
        });

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error?.message || `HTTP ${response.status}`);
        }

        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error('لم يتم استلام رد من الذكاء الاصطناعي');

        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);

        const meal = parsed.meal && typeof parsed.meal === 'object' && parsed.meal.title
          ? {
              title: String(parsed.meal.title).slice(0, 120),
              calories: Math.max(0, Math.round(Number(parsed.meal.calories) || 0)),
              protein: Math.max(0, Math.round(Number(parsed.meal.protein) || 0)),
              carbs: Math.max(0, Math.round(Number(parsed.meal.carbs) || 0)),
              fat: Math.max(0, Math.round(Number(parsed.meal.fat) || 0)),
              items: Array.isArray(parsed.meal.items)
                ? parsed.meal.items.slice(0, 8).map((it) => ({
                    name: String(it.name || 'صنف'),
                    portion: String(it.portion || ''),
                    calories: Math.max(0, Math.round(Number(it.calories) || 0)),
                    protein: Math.max(0, Math.round(Number(it.protein) || 0))
                  }))
                : [],
              note: String(parsed.meal.note || ''),
              source: 'ai'
            }
          : null;

        return {
          reply: String(parsed.reply || (meal ? `حسبتلك وجبة ${meal.title} بالتفصيل تحت:` : 'تحت أمرك يا ماستر!')).slice(0, 1800),
          meal,
          source: 'ai'
        };
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error('تعذر الاتصال بـ Gemini AI');
  }

  /* ------------------------------------------------------------------------
     2. Smart Offline Nutrition Coach & Arabic Multi-Item Parser
     ------------------------------------------------------------------------ */
  function normalizeArabicDigits(str) {
    return String(str || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  }

  function extractQuantityNear(text, key) {
    const idx = text.indexOf(key);
    if (idx === -1) return null;
    const before = text.slice(Math.max(0, idx - 18), idx);
    const after = text.slice(idx + key.length, Math.min(text.length, idx + key.length + 18));

    const mBefore = before.match(/(\d+(?:\.\d+)?)\s*(?:جم|جرام|ج|g)?\s*$/i);
    if (mBefore) return Number(mBefore[1]);

    const mAfter = after.match(/^\s*(\d+(?:\.\d+)?)\s*(?:جم|جرام|ج|g)?/i);
    if (mAfter) return Number(mAfter[1]);

    if (/بيضتين|رغيفين|علبتين|موزتين|شريحتين/.test(key)) return 2;
    return null;
  }

  function parseTextMealLocally(rawText) {
    const text = normalizeArabicDigits(rawText).toLowerCase();
    const matchedItems = [];
    let totalCal = 0;
    let totalP = 0;
    let totalC = 0;
    let totalF = 0;

    for (const food of FOOD_DB) {
      const hitKey = food.keys.find((k) => text.includes(k));
      if (!hitKey) continue;

      const qty = extractQuantityNear(text, hitKey);
      let cal = 0;
      let p = 0;
      let c = 0;
      let f = 0;
      let portionLabel = '';

      if (food.mode === 'gram') {
        const grams = qty && qty >= 15 ? qty : (qty && qty < 15 ? qty * 100 : food.defaultAmt);
        const factor = grams / 100;
        cal = Math.round(food.per100.cal * factor);
        p = Math.round(food.per100.p * factor);
        c = Math.round(food.per100.c * factor);
        f = Math.round(food.per100.f * factor);
        portionLabel = `${Math.round(grams)} جم`;
      } else {
        const count = qty && qty > 0 && qty <= 25 ? qty : food.defaultAmt;
        cal = Math.round(food.perUnit.cal * count);
        p = Math.round(food.perUnit.p * count);
        c = Math.round(food.perUnit.c * count);
        f = Math.round(food.perUnit.f * count);
        portionLabel = `${count} ${food.unitLabel}`;
      }

      matchedItems.push({ name: food.name, portion: portionLabel, calories: cal, protein: p });
      totalCal += cal;
      totalP += p;
      totalC += c;
      totalF += f;
    }

    if (matchedItems.length === 0) return null;

    const title = matchedItems.slice(0, 3).map((i) => i.name).join(' + ');
    return {
      title,
      calories: totalCal,
      protein: totalP,
      carbs: totalC,
      fat: totalF,
      items: matchedItems,
      note: totalP >= 35
        ? 'وجبة ممتازة عالية البروتين لبناء العضلات والشبع لفترة طويلة.'
        : 'تقدير محلي دقيق — يمكنك إضافة مصدر بروتين إضافي لو هدفك بناء عضل.',
      source: 'local'
    };
  }

  function analyzePhotoLocally(colorStats, hintText) {
    const parsedFromHint = hintText ? parseTextMealLocally(hintText) : null;
    if (parsedFromHint) return parsedFromHint;

    let best = MEAL_CATALOG[0];
    let bestDist = Infinity;
    MEAL_CATALOG.forEach((meal) => {
      const p = meal.profile;
      const dist =
        Math.pow(colorStats.warm - p.warm, 2) +
        Math.pow(colorStats.green - p.green, 2) * 1.4 +
        Math.pow(colorStats.pale - p.pale, 2) +
        Math.pow(colorStats.dark - p.dark, 2);
      if (dist < bestDist) {
        bestDist = dist;
        best = meal;
      }
    });

    return cloneCatalogMeal(best);
  }

  function chatLocally({ text = '', image = null }) {
    const clean = normalizeArabicDigits(text).trim();
    const low = clean.toLowerCase();

    // Case 1: User sent a photo (with or without text)
    if (image) {
      const meal = analyzePhotoLocally(image.colorStats, clean);
      return {
        reply: `فحصت صورة الطبق${clean ? ` مع ملاحظتك` : ''} — ده التقدير المبدئي للسعرات والبروتين (ولتحليل بصري فائق الدقة لأي طبق بالذكاء الاصطناعي تقدر تضيف مفتاح Gemini المجاني من الإعدادات):`,
        meal,
        source: 'local'
      };
    }

    // Case 2: User asked for high-protein meal ideas / gym suggestions
    if (/اقتراح|اقترح|عايز وجبة|وجبة فيها|افكار|أفكار|فطار|غداء|عشاء|بعد التمرين|قبل التمرين/.test(low) && !parseTextMealLocally(clean)) {
      if (/فطار/.test(low)) {
        const meal = cloneCatalogMeal(MEAL_CATALOG[1]);
        return {
          reply: 'أقوى فطار للجيم والتركيز: 3 بيضات + 70 جم شوفان باللبن + جبنة قريش. تقدر تضيفها لنظامك الغذائي بضغطة واحدة:',
          meal,
          source: 'local'
        };
      }
      if (/بعد التمرين|50|بروتين/.test(low)) {
        const meal = cloneCatalogMeal(MEAL_CATALOG[0]);
        return {
          reply: 'وجبة مثالية فيها فوق الـ 50 جم بروتين لبعد التمرين: 200 جم صدور فراخ مشوية + 180 جم رز بسمتي + سلطة:',
          meal,
          source: 'local'
        };
      }
      const meal = cloneCatalogMeal(MEAL_CATALOG[4]);
      return {
        reply: 'وجبة خفيفة وسريعة ومليانة بروتين: علبة تونة مصفاة + بطاطس مشوية وسلطة خضراء:',
        meal,
        source: 'local'
      };
    }

    // Case 3: Parse foods mentioned in user's message
    const parsedMeal = parseTextMealLocally(clean);
    if (parsedMeal) {
      return {
        reply: `حسبتلك إجمالي السعرات والماكروز للوجبة دي (${parsedMeal.calories} سعرة • ${parsedMeal.protein} جم بروتين):`,
        meal: parsedMeal,
        source: 'local'
      };
    }

    // Case 4: General fitness / water / protein guidance
    if (/بروتين|تنشيف|تضخيم|سعراتي|دايت|رجيم|مية|مياه|تمرين|جيم/.test(low)) {
      return {
        reply: 'قاعدة سريعة للجيم يا ماستر: استهدف 1.6 إلى 2.2 جم بروتين لكل كيلو من وزنك، نام 7–8 ساعات، واشرب من 3 إلى 4 لتر مياه يومياً. ولو عايز أحسبلك وجبة محددة اكتب مكوناتها أو صوّر الطبق!',
        meal: null,
        source: 'local'
      };
    }

    // Case 5: Greetings & Casual Chat
    if (/^(اهلا|أهلا|أهلاً|سلام|السلام|ازيك|إزيك|عامل ايه|عامل إيه|صباح|مساء|hi|hello|hey)/.test(low)) {
      return {
        reply: 'أهلاً بيك يا ماستر! منوّر الدنيا — احكيلي بتفكر في إيه النهاردة؟ سواء عايز تاخد رأيي في موضوع، ترتّب يومك، أو تحسب سعرات وجبة أنا معاك.',
        meal: null,
        source: 'local'
      };
    }

    // Case 6: Time management, study, productivity & motivation
    if (/وقتي|تنظيم|تركيز|مذاكرة|مذاكره|كسل|أهدافي|اهدافي|شغل|مضغوط|زهقان|تحفيز|focus|study|plan|motivation/.test(low)) {
      return {
        reply: 'أقوى قاعدة عشان تسيطر على يومك يا ماستر:\n1) اختار أهم 3 مهام بس في اليوم واكتبهم في صفحة «اليوم».\n2) اشتغل بنظام 45 دقيقة تركيز كامل (افتح المؤقت في وضع ملء الشاشة) و10 دقايق راحة.\n3) ابدأ بأصعب مهمة وأنت لسه فايق — هتحس بطاقة وإنجاز طول اليوم!\n\nلو عايز نناقش تفاصيل أكتر أو نرتّب خطة كاملة لأي موضوع، اتأكد بس إن مفتاح GEMINI_API_KEY متضاف في Supabase عشان أدردش معاك بحرية كاملة في كل المواضيع.',
        meal: null,
        source: 'local'
      };
    }

    // Case 7: Asking for opinion / advice / general topics
    if (/رايك|رأيك|نصيحة|نصيحه|تنصحني|اعمل ايه|أعمل إيه|اختار|محتار|advice|opinion/.test(low)) {
      return {
        reply: 'أكيد يا ماستر، خد دايماً القرار اللي يقرّبك لهدفك على المدى الطويل مش الأسهل دلوقتي. قارن الاختيارات في 3 نقط: (المكسب بعد 6 شهور، المجهود المطلوب، وهل هتندم لو معملتوش؟).\n\n💡 ملاحظة: أنا حالياً شغال على الوضع المحلي الأوفلاين — بمجرد ما تضيف مفتاح GEMINI_API_KEY المجاني في Supabase Secrets هيتفعّل ذكاء Gemini الكامل وتقدر تدردش معايا في أي موضوع في الدنيا بتفصيل كامل!',
        meal: null,
        source: 'local'
      };
    }

    // Fallback conversational response
    return {
      reply: 'سمعتك يا ماستر! أنا جاهز أساعدك في الدردشة وأخد الرأي والتخطيط وحساب السعرات.\n\nحالياً التطبيق شغال على الوضع المحلي الأوفلاين (بيحسب الأكل والوجبات ويرد على الأسئلة الأساسية). عشان يشتغل **ذكاء Gemini الكامل** وتدردش معايا بحرية تامة في أي موضوع في الحياة، ضيف مفتاح Gemini المجاني في Supabase Secrets وهتلاقي الشارة فوق تحوّلت إلى «ذكاء اصطناعي سحابي AI ✓» فوراً!',
      meal: null,
      source: 'local'
    };
  }

  function cloneCatalogMeal(meal) {
    return {
      catalogId: meal.id,
      title: meal.title,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      items: meal.items.map((i) => ({ ...i })),
      note: meal.note,
      source: 'local'
    };
  }

  global.BatVision = {
    MEAL_CATALOG,
    prepareImage,
    chatWithGemini,
    chatLocally,
    cloneCatalogMeal
  };
})(window);
