/* ==========================================================================
   BATCOMPUTER VISION — Food Calorie & Macro Analyzer
   Supports Real Gemini Vision API (Free Key) + Offline Visual Fallback
   ========================================================================== */

(function (global) {
  'use strict';

  // Curated Egyptian & Gym Meals for Offline Visual Matching / Quick Tuning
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

  /* Compress image to reasonable JPEG base64 for fast scanning & API calls */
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

          resolve({ dataUrl, base64, mimeType: 'image/jpeg', width, height, colorStats });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  /* Extract basic visual color/texture proportions from the dish center */
  function extractColorStats(ctx, width, height) {
    const sampleSize = 64;
    const tmp = document.createElement('canvas');
    tmp.width = sampleSize;
    tmp.height = sampleSize;
    const tctx = tmp.getContext('2d');
    // Crop center 70% where the plate usually sits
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

      if (lum < 72) {
        dark++;
      } else if (lum > 185 && Math.abs(r - g) < 28 && Math.abs(g - b) < 32) {
        pale++;
      } else if (g > r * 1.06 && g > b * 1.08) {
        green++;
      } else if (r > b * 1.15) {
        warm++;
      }
    }

    return {
      warm: warm / total,
      green: green / total,
      pale: pale / total,
      dark: dark / total
    };
  }

  /* Real AI Vision via Google Gemini API (Free key from Google AI Studio) */
  async function analyzeWithGemini(base64, mimeType, apiKey, hintText) {
    const prompt = [
      'أنت خبير تغذية رياضية وماسح ذكي لوجبات الطعام.',
      'انظر بدقة إلى صورة الطعام المرفقة وقدّر العناصر الظاهرة والكميات التقريبية بالجرام والسعرات والماكروز.',
      hintText ? `ملاحظة إضافية من المستخدم: ${hintText}` : '',
      'أرجع النتيجة بصيغة JSON صالحة فقط بدون أي نص خارج الـ JSON وبدون markdown كالتالي:',
      '{',
      '  "title": "اسم الوجبة بالعربي بشكل مختصر",',
      '  "calories": 550,',
      '  "protein": 42,',
      '  "carbs": 48,',
      '  "fat": 16,',
      '  "items": [',
      '    {"name": "اسم الصنف", "portion": "الكمية التقريبية", "calories": 300, "protein": 35}',
      '  ],',
      '  "note": "تقييم سريع ومفيد للوجبة من ناحية الجيم والدايت بجملة واحدة"',
      '}'
    ].filter(Boolean).join('\n');

    const models = ['gemini-2.0-flash', 'gemini-2.5-flash'];
    let lastError = null;

    for (const model of models) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64 } }
              ]
            }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json'
            }
          })
        });

        const payload = await response.json();
        if (!response.ok) {
          const msg = payload?.error?.message || `HTTP ${response.status}`;
          throw new Error(msg);
        }

        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error('لم يتم استلام نتيجة من الذكاء الاصطناعي');

        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);

        return {
          title: String(parsed.title || 'وجبة مصورة').slice(0, 120),
          calories: Math.max(0, Math.round(Number(parsed.calories) || 0)),
          protein: Math.max(0, Math.round(Number(parsed.protein) || 0)),
          carbs: Math.max(0, Math.round(Number(parsed.carbs) || 0)),
          fat: Math.max(0, Math.round(Number(parsed.fat) || 0)),
          items: Array.isArray(parsed.items)
            ? parsed.items.slice(0, 8).map((it) => ({
                name: String(it.name || 'صنف'),
                portion: String(it.portion || ''),
                calories: Math.max(0, Math.round(Number(it.calories) || 0)),
                protein: Math.max(0, Math.round(Number(it.protein) || 0))
              }))
            : [],
          note: String(parsed.note || 'تقدير ذكي بناءً على شكل ومكونات الطبق في الصورة.'),
          source: 'ai'
        };
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error('تعذر الاتصال بمحرك الذكاء الاصطناعي');
  }

  /* Offline Local Visual Heuristic Matcher (Works immediately with zero setup) */
  function analyzeLocally(colorStats, hintText) {
    const hint = String(hintText || '').toLowerCase();

    // Keyword boost if user typed a short hint
    const keywordMap = [
      { id: 'eggs_oats', words: ['بيض', 'شوفان', 'فطار', 'جبن', 'فول', 'egg', 'oat'] },
      { id: 'chicken_rice', words: ['فراخ', 'دجاج', 'صدور', 'رز', 'أرز', 'chicken', 'rice'] },
      { id: 'meat_steak', words: ['لحم', 'لحمة', 'كفتة', 'ستيك', 'مشوي', 'steak', 'meat', 'beef'] },
      { id: 'salad_bowl', words: ['سلطة', 'خضار', 'salad'] },
      { id: 'tuna_potato', words: ['تونة', 'سمك', 'بطاطس', 'tuna', 'fish'] },
      { id: 'pasta_chicken', words: ['مكرونة', 'باستا', 'pasta', 'كشري'] },
      { id: 'fast_food', words: ['برجر', 'بيتزا', 'شاورما', 'ساندوتش', 'burger', 'pizza'] }
    ];

    if (hint) {
      for (const entry of keywordMap) {
        if (entry.words.some((w) => hint.includes(w))) {
          const found = MEAL_CATALOG.find((m) => m.id === entry.id);
          if (found) return cloneCatalogMeal(found);
        }
      }
    }

    // Visual profile distance matching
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

  function scaleMealResult(baseMeal, multiplier) {
    const factor = Number(multiplier) || 1;
    return {
      ...baseMeal,
      calories: Math.round(baseMeal.calories * factor),
      protein: Math.round(baseMeal.protein * factor),
      carbs: Math.round(baseMeal.carbs * factor),
      fat: Math.round(baseMeal.fat * factor),
      items: (baseMeal.items || []).map((i) => ({
        ...i,
        calories: Math.round((i.calories || 0) * factor),
        protein: Math.round((i.protein || 0) * factor)
      }))
    };
  }

  global.BatVision = {
    MEAL_CATALOG,
    prepareImage,
    analyzeWithGemini,
    analyzeLocally,
    cloneCatalogMeal,
    scaleMealResult
  };
})(window);
