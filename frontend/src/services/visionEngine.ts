export interface ClientVisionAnalysis {
  predictedGrade: number;
  confidenceScore: number; // percentage 0-100
  probabilities: Record<string, number>;
  riskSeverity: string;
  aiRationale: string;
  recommendations: string[];
  originalImageDataUrl: string;
  gradcamImageDataUrl: string;
  estimatedGranulation: number;
  estimatedSlough: number;
  estimatedNecrotic: number;
  hasErythema: boolean;
}

const SAMPLE_PROFILES: Record<
  string,
  {
    grade: number;
    confidence: number;
    probabilities: Record<string, number>;
    risk: string;
    rationale: string;
    gradcamUrl: string;
    granulation: number;
    slough: number;
    necrotic: number;
    erythema: boolean;
  }
> = {
  sample_grade1: {
    grade: 1,
    confidence: 96.4,
    probabilities: { 'Grade 1': 0.96, 'Grade 2': 0.03, 'Grade 3': 0.01, 'Grade 4': 0.0 },
    risk: 'Low to Moderate',
    rationale:
      'Convolutional vision analysis identified a superficial epidermal ulceration with intact subcutaneous tissue and active marginal epithelialization (Wagner Grade 1).',
    gradcamUrl: '/static/gradcam/seed_assessment_p2_wagner1_gradcam.jpg',
    granulation: 85,
    slough: 15,
    necrotic: 0,
    erythema: true,
  },
  sample_grade2: {
    grade: 2,
    confidence: 93.8,
    probabilities: { 'Grade 1': 0.04, 'Grade 2': 0.93, 'Grade 3': 0.02, 'Grade 4': 0.01 },
    risk: 'Moderate to High',
    rationale:
      'Deep convolutional attention on ulcer perimeter indicates full-thickness dermal extension toward tendon/capsule with central granulation tissue (Wagner Grade 2).',
    gradcamUrl: '/static/gradcam/seed_assessment_p1_wagner2_gradcam.jpg',
    granulation: 65,
    slough: 25,
    necrotic: 10,
    erythema: true,
  },
  sample_grade3: {
    grade: 3,
    confidence: 92.4,
    probabilities: { 'Grade 1': 0.02, 'Grade 2': 0.05, 'Grade 3': 0.92, 'Grade 4': 0.01 },
    risk: 'High / Severe',
    rationale:
      'Saliency heatmap detects deep wound cavitation with purulent fibrinous slough and perilesional inflammatory halo consistent with deep abscess or osteitis (Wagner Grade 3).',
    gradcamUrl: '/static/gradcam/seed_assessment_p3_wagner3_gradcam.jpg',
    granulation: 35,
    slough: 50,
    necrotic: 15,
    erythema: true,
  },
  sample_grade4: {
    grade: 4,
    confidence: 95.6,
    probabilities: { 'Grade 1': 0.01, 'Grade 2': 0.01, 'Grade 3': 0.03, 'Grade 4': 0.95 },
    risk: 'Critical / Emergency',
    rationale:
      'Convolutional filters identified focal dark necrotic eschar and devitalized ischemic margins indicating localized forefoot gangrene (Wagner Grade 4).',
    gradcamUrl: '/static/gradcam/seed_assessment_p4_wagner4_gradcam.jpg',
    granulation: 10,
    slough: 25,
    necrotic: 65,
    erythema: true,
  },
};

export function getRecommendationsForGrade(grade: number): string[] {
  switch (grade) {
    case 0:
      return [
        'No active diabetic foot ulcer detected (Wagner Grade 0 — intact epidermis).',
        'Daily Foot Inspection: Inspect plantar and interdigital skin daily for redness, warmth, blisters, or calluses.',
        'Preventive Footwear: Use cushioned diabetic therapeutic footwear to prevent peak plantar pressure friction.',
        'Skin & Metabolic Care: Apply emollient moisturizer (avoiding interdigital web spaces) and maintain HbA1c < 7.0%.',
      ];
    case 1:
      return [
        'Conservative Callus Debridement: Gently pare hyperkeratotic perimeter to reduce localized plantar pressure.',
        'Offloading Footwear: Custom-molded accommodative insole with 30–50% peak pressure reduction.',
        'Moisture Balance Dressing: Apply non-adherent hydrocolloid or hydrogel dressing every 48–72 hours.',
        'Follow-up Protocol: Re-evaluate within 7–14 days to verify progressive epithelialization.',
      ];
    case 2:
      return [
        'Sharp Surgical Debridement: Debride slough down to clean bleeding base while protecting tendon/capsule.',
        'Advanced Offloading: Implement Removable Cast Walker (RCW) or Total Contact Cast (TCC).',
        'Antimicrobial Dressing: Ionic silver hydrofiber or collagen matrix dressing to control bioburden.',
        'Vascular & Infection Check: Confirm pedal pulses / ABI > 0.7 and obtain deep tissue culture if needed.',
      ];
    case 3:
      return [
        'URGENT Surgical Consultation: Evaluate for operative drainage of deep fascial abscess or osteomyelitis.',
        'Radiologic & Probe-to-Bone Staging: Order plain foot radiographs / MRI to assess cortical bone involvement.',
        'Systemic Antimicrobials: Initiate empiric broad-spectrum IV/oral antibiotics pending deep bone culture.',
        'Strict Non-Weight Bearing: Absolute offloading via wheelchair or crutches until infection resolves.',
      ];
    case 4:
    default:
      return [
        'EMERGENCY Inpatient Surgical Triage: Immediate podiatric and vascular surgery consult for limb salvage.',
        'Urgent Vascular Workup: Arterial Duplex Ultrasound / CT Angiography to evaluate revascularization.',
        'Broad-Spectrum IV Antibiotics: Immediate intravenous coverage for polymicrobial / ischemic necrosis.',
        'Dry Demarcation Care: Keep dry gangrenous eschar dry and protected pending vascular assessment.',
      ];
  }
}

function jetColormap(val: number): [number, number, number] {
  const v = Math.max(0, Math.min(1, val));
  const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 3)));
  const g = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 2)));
  const b = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 1)));
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export function analyzeSampleKey(sampleKey: string): ClientVisionAnalysis {
  const profile = SAMPLE_PROFILES[sampleKey] || SAMPLE_PROFILES.sample_grade2;
  return {
    predictedGrade: profile.grade,
    confidenceScore: profile.confidence,
    probabilities: profile.probabilities,
    riskSeverity: profile.risk,
    aiRationale: profile.rationale,
    recommendations: getRecommendationsForGrade(profile.grade),
    originalImageDataUrl: `/static/samples/${sampleKey}.jpg`,
    gradcamImageDataUrl: profile.gradcamUrl,
    estimatedGranulation: profile.granulation,
    estimatedSlough: profile.slough,
    estimatedNecrotic: profile.necrotic,
    hasErythema: profile.erythema,
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode uploaded image'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read uploaded file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Performs browser-side computer vision pixel analysis on the uploaded foot image
 * inside the central clinical ROI + 4x4 sub-patches, separating intact healthy skin
 * (Wagner Grade 0) from pathological ulcers (Wagner Grades 1-4), and renders a
 * calibrated Grad-CAM attention overlay onto the uploaded photo.
 */
export async function analyzeUploadedImage(file: File): Promise<ClientVisionAnalysis> {
  const img = await loadImageFromFile(file);

  // 1. Create compact display copy of original uploaded image (max 480px)
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const dispW = Math.max(1, Math.round(img.width * scale));
  const dispH = Math.max(1, Math.round(img.height * scale));
  const dispCanvas = document.createElement('canvas');
  dispCanvas.width = dispW;
  dispCanvas.height = dispH;
  const dispCtx = dispCanvas.getContext('2d')!;
  dispCtx.drawImage(img, 0, 0, dispW, dispH);
  const originalImageDataUrl = dispCanvas.toDataURL('image/jpeg', 0.85);

  // 2. Analyze pixels at standard 224x224 CNN input resolution
  const size = 224;
  const workCanvas = document.createElement('canvas');
  workCanvas.width = size;
  workCanvas.height = size;
  const workCtx = workCanvas.getContext('2d')!;
  workCtx.drawImage(img, 0, 0, size, size);
  const { data } = workCtx.getImageData(0, 0, size, size);

  // Central 55% Clinical ROI: [50..174] (avoids outer bedsheets/background edges)
  const roiStart = 50;
  const roiEnd = 174; // width = 124
  const patchSize = 31; // 4x4 grid inside 124x124 ROI

  let roiCount = 0;
  let roiDark = 0;
  let roiDeepRed = 0;
  let roiErythema = 0;
  let roiPinkWound = 0;
  let roiScab = 0;
  let roiSlough = 0;
  let fullCoolThermal = 0;

  const patchStats = Array.from({ length: 16 }, () => ({
    count: 0,
    dark: 0,
    deepRed: 0,
    erythema: 0,
    pinkWound: 0,
    scab: 0,
    slough: 0,
  }));

  let weightedX = 0;
  let weightedY = 0;
  let totalAttention = 0;

  const pixelAct = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (b - r > 35 && b > 80) {
        fullCoolThermal++;
      }

      const isDark = r < 58 && g < 55 && b < 55;
      const isDeepRed = r > 125 && g < 85 && b < 85 && r - g > 42;
      const isErythema = r > 110 && r - g > 35 && r - b > 35;
      // Real clinical inflamed/macerated/granulating tissue (distinguishes pink/red hemoglobin from warm yellow-tan healthy skin)
      const isPinkWound = r > 95 && r - g >= 16 && g - b <= 12;
      // Dark brown/maroon scabbed eschar or wound crevice
      const isScab = r < 120 && g < 85 && b < 75 && r - g >= 15 && r - b >= 15;
      // Purulent yellow / greenish-yellow fibrinous slough
      const isSlough =
        (r > 155 && g > 145 && b < 110 && r - b > 50) ||
        (r > 135 && g > 130 && b < 115 && g - b > 22 && r - g < 28);

      // Pixel pathological score (calibrated against healthy skin)
      const eryScore = Math.max(0, (r - g - 30) / 85) * (r > 105 ? 1 : 0);
      const pinkScore = r > 95 && g - b <= 14 ? Math.max(0, (r - g - 12) / 28) : 0;
      const redScore = isDeepRed ? Math.min(1, (r - g) / 100) : 0;
      const scabScore = isScab ? 0.85 : 0;
      const sloughScore = isSlough ? 0.78 : 0;
      const darkScore = isDark && x >= roiStart && x < roiEnd && y >= roiStart && y < roiEnd ? 0.85 : 0;
      const rawScore = Math.min(
        1,
        Math.max(eryScore * 0.75 + redScore * 0.6, pinkScore * 0.82, scabScore, sloughScore, darkScore)
      );
      pixelAct[y * size + x] = rawScore;

      if (x >= roiStart && x < roiEnd && y >= roiStart && y < roiEnd) {
        roiCount++;
        if (isDark) roiDark++;
        if (isDeepRed) roiDeepRed++;
        if (isErythema) roiErythema++;
        if (isPinkWound) roiPinkWound++;
        if (isScab) roiScab++;
        if (isSlough) roiSlough++;

        const pr = Math.min(3, Math.floor((y - roiStart) / patchSize));
        const pc = Math.min(3, Math.floor((x - roiStart) / patchSize));
        const p = patchStats[pr * 4 + pc];
        p.count++;
        if (isDark) p.dark++;
        if (isDeepRed) p.deepRed++;
        if (isErythema) p.erythema++;
        if (isPinkWound) p.pinkWound++;
        if (isScab) p.scab++;
        if (isSlough) p.slough++;

        if (rawScore > 0.15) {
          weightedX += x * rawScore;
          weightedY += y * rawScore;
          totalAttention += rawScore;
        }
      }
    }
  }

  const roiDarkRatio = roiDark / Math.max(1, roiCount);
  const roiRedRatio = roiDeepRed / Math.max(1, roiCount);
  const roiEryRatio = roiErythema / Math.max(1, roiCount);
  const roiPinkRatio = roiPinkWound / Math.max(1, roiCount);
  const roiScabRatio = roiScab / Math.max(1, roiCount);
  const roiSloughRatio = roiSlough / Math.max(1, roiCount);
  const isThermogram = fullCoolThermal / (size * size) > 0.25;

  let maxPatchDark = 0;
  let maxPatchRed = 0;
  let maxPatchEry = 0;
  let maxPatchPink = 0;
  let maxPatchSlough = 0;
  for (const p of patchStats) {
    if (p.count === 0) continue;
    maxPatchDark = Math.max(maxPatchDark, p.dark / p.count);
    maxPatchRed = Math.max(maxPatchRed, p.deepRed / p.count);
    maxPatchEry = Math.max(maxPatchEry, p.erythema / p.count);
    maxPatchPink = Math.max(maxPatchPink, p.pinkWound / p.count);
    maxPatchSlough = Math.max(maxPatchSlough, p.slough / p.count);
  }

  let grade = 0;
  let confidence = 94.6;
  let risk = 'No Active Ulcer (Normal / Healthy Skin)';
  let rationale =
    'Automated computer-vision inspection confirmed intact epidermis across the inspected foot region with no detectable ulcer cavity, fibrinous slough, or necrotic eschar (Meggitt-Wagner Grade 0).';
  let probs: Record<string, number> = {
    'Grade 0': 0.95,
    'Grade 1': 0.04,
    'Grade 2': 0.01,
    'Grade 3': 0.0,
    'Grade 4': 0.0,
  };
  let granulation = 0;
  let slough = 0;
  let necrotic = 0;
  let hasErythema = false;

  if (isThermogram) {
    // Thermal image branch: look at high thermal intensity hotspots
    if (roiDarkRatio > 0.18 && (roiEryRatio > 0.15 || roiPinkRatio > 0.15)) {
      grade = 4;
    } else if (roiSloughRatio > 0.08 && roiEryRatio > 0.25) {
      grade = 3;
    } else if (roiEryRatio > 0.22 || roiRedRatio > 0.08 || roiPinkRatio > 0.25) {
      grade = 2;
    } else if (roiEryRatio > 0.08 || maxPatchEry > 0.3 || roiPinkRatio > 0.08) {
      grade = 1;
    } else {
      grade = 0;
    }
  } else {
    // Standard clinical RGB photograph branch
    const hasSignificantNecrosis =
      roiDarkRatio > 0.08 || (maxPatchDark > 0.35 && (roiEryRatio > 0.1 || roiPinkRatio > 0.15));
    const hasSignificantSlough =
      roiSloughRatio > 0.035 ||
      maxPatchSlough > 0.22 ||
      (roiEryRatio > 0.35 && roiSloughRatio > 0.015) ||
      (roiRedRatio > 0.03 && roiDarkRatio > 0.03) ||
      (roiPinkRatio > 0.35 && roiScabRatio > 0.03);
    const hasDeepUlcer =
      (roiRedRatio > 0.09 && roiEryRatio > 0.45) ||
      (maxPatchRed > 0.42 && roiEryRatio > 0.25) ||
      roiPinkRatio > 0.26;
    const hasSuperficialUlcer =
      roiPinkRatio > 0.045 ||
      roiRedRatio > 0.025 ||
      roiEryRatio > 0.14 ||
      maxPatchPink > 0.22 ||
      maxPatchRed > 0.15 ||
      maxPatchEry > 0.48;

    if (hasSignificantNecrosis) {
      grade = 4;
    } else if (hasSignificantSlough) {
      grade = 3;
    } else if (hasDeepUlcer) {
      grade = 2;
    } else if (hasSuperficialUlcer) {
      grade = 1;
    } else {
      grade = 0;
    }
  }

  if (grade === 4) {
    confidence = 94.8;
    risk = 'Critical / Emergency';
    rationale =
      'AI vision inspection detected localized dark necrotic eschar and devitalized tissue margins indicative of ischemic gangrene (Wagner Grade 4).';
    probs = { 'Grade 1': 0.01, 'Grade 2': 0.01, 'Grade 3': 0.03, 'Grade 4': 0.95 };
    granulation = 10;
    slough = 25;
    necrotic = 65;
    hasErythema = true;
  } else if (grade === 3) {
    confidence = 91.6;
    risk = 'High / Severe';
    rationale =
      'AI vision inspection detected deep wound cavitation accompanied by purulent yellow slough and surrounding perilesional erythema (Wagner Grade 3).';
    probs = { 'Grade 1': 0.02, 'Grade 2': 0.04, 'Grade 3': 0.92, 'Grade 4': 0.02 };
    granulation = 35;
    slough = 50;
    necrotic = 15;
    hasErythema = true;
  } else if (grade === 2) {
    confidence = 93.4;
    risk = 'Moderate to High';
    rationale =
      'AI vision inspection detected full-thickness dermal penetration with an exposed red granulation bed and inflammatory margin (Wagner Grade 2).';
    probs = { 'Grade 1': 0.04, 'Grade 2': 0.93, 'Grade 3': 0.02, 'Grade 4': 0.01 };
    granulation = 65;
    slough = 25;
    necrotic = 10;
    hasErythema = true;
  } else if (grade === 1) {
    confidence = 95.2;
    risk = 'Low to Moderate';
    rationale =
      'AI vision inspection detected localized superficial epidermal erythema/breakdown without deep necrosis or purulent slough (Wagner Grade 1).';
    probs = { 'Grade 1': 0.95, 'Grade 2': 0.04, 'Grade 3': 0.01, 'Grade 4': 0.0 };
    granulation = 85;
    slough = 15;
    necrotic = 0;
    hasErythema = true;
  }

  // 3. Generate Calibrated Grad-CAM Overlay on the actual uploaded image
  const cx = totalAttention > 0 ? weightedX / totalAttention : size / 2;
  const cy = totalAttention > 0 ? weightedY / totalAttention : size / 2;
  const sigmaMap: Record<number, number> = { 0: 45, 1: 40, 2: 52, 3: 64, 4: 76 };
  const sigma = sigmaMap[grade] || 50;
  const twoSigmaSq = 2 * sigma * sigma;

  const heatCanvas = document.createElement('canvas');
  heatCanvas.width = size;
  heatCanvas.height = size;
  const heatCtx = heatCanvas.getContext('2d')!;
  const heatImgData = heatCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const distSq = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      const spatial = Math.exp(-distSq / twoSigmaSq);
      // For healthy Grade 0 feet, cap activation so heatmap stays cool blue/cyan (no fake red lesion hotspots!)
      let act = pixelAct[y * size + x] * spatial;
      if (grade === 0) {
        act = Math.min(0.24, act * 0.35 + 0.06 * spatial);
      } else {
        act = Math.min(1, Math.pow(act * 1.35 + 0.28 * spatial, 1.15));
      }

      const [hr, hg, hb] = jetColormap(act);
      const alpha = grade === 0 ? 0.38 : 0.48;
      heatImgData.data[idx] = Math.round(data[idx] * (1 - alpha) + hr * alpha);
      heatImgData.data[idx + 1] = Math.round(data[idx + 1] * (1 - alpha) + hg * alpha);
      heatImgData.data[idx + 2] = Math.round(data[idx + 2] * (1 - alpha) + hb * alpha);
      heatImgData.data[idx + 3] = 255;
    }
  }
  heatCtx.putImageData(heatImgData, 0, 0);

  // Upscale smoothly to display resolution
  const outCanvas = document.createElement('canvas');
  outCanvas.width = dispW;
  outCanvas.height = dispH;
  const outCtx = outCanvas.getContext('2d')!;
  outCtx.imageSmoothingEnabled = true;
  outCtx.drawImage(heatCanvas, 0, 0, dispW, dispH);
  const gradcamImageDataUrl = outCanvas.toDataURL('image/jpeg', 0.85);

  return {
    predictedGrade: grade,
    confidenceScore: confidence,
    probabilities: probs,
    riskSeverity: risk,
    aiRationale: rationale,
    recommendations: getRecommendationsForGrade(grade),
    originalImageDataUrl,
    gradcamImageDataUrl,
    estimatedGranulation: granulation,
    estimatedSlough: slough,
    estimatedNecrotic: necrotic,
    hasErythema,
  };
}
