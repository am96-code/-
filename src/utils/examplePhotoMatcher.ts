import type { Lesson1MajorExample } from '../data/lesson1MajorExamples';
import fieldEngineerBricksImg from '../assets/images/field_engineer_bricks_1796610913814.jpg';
import labControlEngineerImg from '../assets/images/lab_control_engineer_1796610913161.jpg';
import dailyLifeStepsImg from '../assets/images/daily_life_steps_1796610913794.jpg';
import techServerAnalyticsImg from '../assets/images/tech_server_analytics_1796610913911.jpg';
import businessWarehouseInvoiceImg from '../assets/images/business_warehouse_invoice_1796610913759.jpg';
import biomedicalLabTubesImg from '../assets/images/biomedical_lab_tubes_1796610914747.jpg';
import kitchenEggsCartonsImg from '../assets/images/kitchen_eggs_cartons_1796613207496.jpg';
import carDashboardOdometerImg from '../assets/images/car_dashboard_odometer_1796613207592.jpg';
import dailyMealCaloriesImg from '../assets/images/daily_meal_calories_1796613209364.jpg';
import buildingStreetNumberImg from '../assets/images/building_street_number_1796613208671.jpg';
import smartphoneAppNotificationsImg from '../assets/images/smartphone_app_notifications_1796613223565.jpg';
import retailStoreInvoiceImg from '../assets/images/retail_store_invoice_1796613223103.jpg';
import architectBlueprintDeskImg from '../assets/images/architect_blueprint_desk_1796613224874.jpg';
import solarElectricalMeterImg from '../assets/images/solar_electrical_meter_1796613224415.jpg';
import groceryCratesPackagingImg from '../assets/images/grocery_crates_packaging_1796633763089.jpg';
import bakeryFractionSlicesImg from '../assets/images/bakery_fraction_slices_1796633761249.jpg';
import storeUnitBottlesImg from '../assets/images/store_unit_bottles_1796633760725.jpg';
import winterThermometerMountainImg from '../assets/images/winter_thermometer_mountain_1796633761545.jpg';
import microchipWaferLabImg from '../assets/images/microchip_wafer_lab_1796633762605.jpg';
import surveyorTriangleSiteImg from '../assets/images/surveyor_triangle_site_1796633762919.jpg';
import majorAiVisionImg from '../assets/images/major_ai_vision_1796632003849.jpg';
import majorCsAlgorithmsImg from '../assets/images/major_cs_algorithms_1796632004137.jpg';
import majorCybersecurityNetworkImg from '../assets/images/major_cybersecurity_network_1796632003835.jpg';
import majorMechanicalGearsImg from '../assets/images/major_mechanical_gears_1796632002698.jpg';
import majorRenewableSolarImg from '../assets/images/major_renewable_solar_1796632003695.jpg';

export interface StructuredExampleContent {
  situationText: string;
  howApplied: string;
  whyNeeded: string;
}

export function matchExampleRealPhoto(
  example: Lesson1MajorExample,
  deck: 'specialty' | 'life',
  major: string,
  allowMajorFallback = true
): string | undefined {
  const sceneText = `${example.title} ${example.scenario}`;
  const combinedWithMeta = `${sceneText} ${example.category ?? ''} ${major}`;

  // 1. Specific newly generated real-world Level 1 scenes (Lessons 2-7)
  if (/(كراتين التفاح|صناديق الخضار|عبوات العصير|تفاحة|خضار)/.test(sceneText)) {
    return groceryCratesPackagingImg;
  }
  if (/(فطيرة|مخبز|بيتزا|أرباع|قطعة متبقية|قسّم|أثلاث)/.test(sceneText)) {
    return bakeryFractionSlicesImg;
  }
  if (/(عبوتين|زجاجتين|معدل الوحدة|سوبرماركت|لتر|عصير|زيت|مقارنة سعر)/.test(sceneText)) {
    return storeUnitBottlesImg;
  }
  if (/(تبريد|ثلاجة|تحت الصفر|جبل|طقس|حرارة سالبة|غواصة|منسوب تحت)/.test(sceneText)) {
    return winterThermometerMountainImg;
  }
  if (/(شريحة سيليكون|ميكرون|نانومتر|مجهري|رقاقة|ترانزستور|كتابة علمية|ممر كهربائي)/.test(sceneText)) {
    return microchipWaferLabImg;
  }
  if (/(مثلث قائم|وتر|فيثاغورس|توتيد خيط|مساحة أرض|ساحة|فناء|سلّم|سُلّم)/.test(sceneText)) {
    return surveyorTriangleSiteImg;
  }

  // 2. Strict scenario-specific daily life & household scenes (Lesson 1 & general)
  if (/(بيض|كراتين|مطبخ|علبة قياسية)/.test(sceneText)) {
    return kitchenEggsCartonsImg;
  }
  if (/(سعرات|وجبة|طعام|غذائ)/.test(sceneText)) {
    return dailyMealCaloriesImg;
  }
  if (/(سيارة|لوحة السيارة|عداد المسافة|كيلومتر|رحلة|بنزين|وقود)/.test(sceneText)) {
    return carDashboardOdometerImg;
  }
  if (/(مبنى|شقة|عنوان|بريدي)/.test(sceneText)) {
    return buildingStreetNumberImg;
  }
  if (/(خطوة|مشي|ساعتك الذكية|عداد خطوات)/.test(sceneText)) {
    return dailyLifeStepsImg;
  }

  // 3. Technology & cybersecurity & algorithms scenes
  if (/(هاتف|إشعارات|رسائل|تطبيق|متابعين|رمز التحقق|رمز الدخول|بطارية|شحن|تنزيل|تنزيلات)/.test(sceneText)) {
    return smartphoneAppNotificationsImg;
  }
  if (/(ذكاء اصطناعي|رؤية حاسوبية|شبكة عصبية|تدريب نموذج)/.test(sceneText)) {
    return majorAiVisionImg;
  }
  if (/(خوارزمي|فهرس|برمجي|تعقيد|بنية بيانات|كود)/.test(sceneText)) {
    return majorCsAlgorithmsImg;
  }
  if (/(أمن سيبراني|سيبراني|تشفير|جدار حماية|هجمات|محاولات دخول)/.test(sceneText)) {
    return majorCybersecurityNetworkImg;
  }

  // 4. Commerce & retail scenes
  if (/(فاتورة|مبيعات المتجر|عروض أسعار|موردين|سعر|خصم|ميزانية|متجر|ربح)/.test(sceneText)) {
    return retailStoreInvoiceImg;
  }
  if (/(مخزون|مستودع تجاري|بضائع|صناديق|شحن|عبوة|عبوات|الطلبات الشهرية|جرد)/.test(sceneText)) {
    return businessWarehouseInvoiceImg;
  }

  // 5. Engineering & medical specialty scenes
  if (/(طبية|أنابيب|مختبر|عينات|حامل|مخبري|جرعة|محلول)/.test(sceneText)) {
    return biomedicalLabTubesImg;
  }
  if (/(طوب|موقع بناء|إسمنت|منسوب|مساحة أرضية|شاحنات|أسياخ|طريق|أعمدة|جدار|خرسانة)/.test(sceneText)) {
    return fieldEngineerBricksImg;
  }
  if (/(مخطط|معماري|قاعات|واجهة|مدرّج|بوابة|ممر|مجسم|مقياس رسم)/.test(sceneText)) {
    return architectBlueprintDeskImg;
  }
  if (/(طاقة متجددة|ألواح شمسية|توربينات|رياح|إشعاع شمسي)/.test(sceneText)) {
    return majorRenewableSolarImg;
  }
  if (/(كهربا|عاكس|عداد الكهرباء|محطة|واط|لوحة توزيع|قواطع|استهلاك|جهد|تيار|مقاومة)/.test(sceneText)) {
    return solarElectricalMeterImg;
  }
  if (/(تروس|ترس|محرك ميكانيكي|مكبس|دوران|عزم|ميكانيك|توربين|ضاغط|مضخة)/.test(sceneText)) {
    return majorMechanicalGearsImg;
  }
  if (/(خادم|خوادم|برمج|منفذ|شبكة|حاسوب|فيديو|مشاهدات|تحديث|ذاكرة|تصنيف الصور|مجموعتي بيانات)/.test(sceneText)) {
    return techServerAnalyticsImg;
  }
  if (/(روبوت|وحدة التحكم|مشفّر|محور|مراوح|صواميل|سير التجميع|حساس)/.test(sceneText)) {
    return labControlEngineerImg;
  }

  // Only allow general major-level fallback for curated specialty examples
  if (!allowMajorFallback || deck !== 'specialty') {
    return undefined;
  }

  if (/(مدني)/.test(combinedWithMeta)) return fieldEngineerBricksImg;
  if (/(معماري)/.test(combinedWithMeta)) return architectBlueprintDeskImg;
  if (/(طبية حيوية)/.test(combinedWithMeta)) return biomedicalLabTubesImg;
  if (/(كهربائية)/.test(combinedWithMeta)) return solarElectricalMeterImg;
  if (/(طاقة متجددة)/.test(combinedWithMeta)) return majorRenewableSolarImg;
  if (/(ميكانيك)/.test(combinedWithMeta)) return majorMechanicalGearsImg;
  if (/(ميكاترونكس)/.test(combinedWithMeta)) return labControlEngineerImg;
  if (/(ذكاء اصطناعي)/.test(combinedWithMeta)) return majorAiVisionImg;
  if (/(امن سيبراني)/.test(combinedWithMeta)) return majorCybersecurityNetworkImg;
  if (/(علوم حاسوب)/.test(combinedWithMeta)) return majorCsAlgorithmsImg;
  if (/(تقنية معلومات)/.test(combinedWithMeta)) return techServerAnalyticsImg;

  return undefined;
}

export function getStructuredExampleContent(
  example: Lesson1MajorExample,
  deck: 'specialty' | 'life',
  major: string
): StructuredExampleContent {
  if (example.situationText && example.howApplied && example.whyNeeded) {
    return {
      situationText: example.situationText,
      howApplied: example.howApplied,
      whyNeeded: example.whyNeeded,
    };
  }

  const badge = example.topicBadge;
  const cue = example.numericalCue;

  let howApplied: string;
  if (badge.includes('قراءة')) {
    howApplied = `نقرأ العدد ونفصل خانة الألوف عن باقي الخانات، ونحفظ كل خانة غير منطوقة بالصفر (0) لتوثيق الكمية بدقة (${cue}).`;
  } else if (badge.includes('القيمة المكانية')) {
    howApplied = `نحدّد وزن كل رقم بحسب موقعه في العدد (آحاد، عشرات، مئات، ألوف) ونحفظ الخانات الخالية بالصفر (${cue}).`;
  } else if (badge.includes('المقارنة')) {
    howApplied = `نقارن القيم بدقة وفق ترتيب الخانات أو معدل الوحدة لاتخاذ القرار الصحيح (${cue}).`;
  } else if (badge.includes('التقريب')) {
    howApplied = `ننظر إلى الرقم المجاور لمنزلة التقريب مباشرة للوصول إلى تقدير واضح وسريع (${cue}).`;
  } else if (badge.includes('كسر') || badge.includes('عشري')) {
    howApplied = `نقسم الكل لأجزاء متساوية أو نوحّد الصورة الكسرية والعشرية لحساب المقدار بدقة (${cue}).`;
  } else if (badge.includes('نسبة') || badge.includes('معدل') || badge.includes('تناسب')) {
    howApplied = `نحسب معدل الوحدة أو الضرب التبادلي أو النسبة من 100 للمقارنة والتقدير بدقة (${cue}).`;
  } else if (badge.includes('سالب') || badge.includes('إشارة')) {
    howApplied = `نحدد الاتجاه حول الصفر (موجب أو سالب) ونطبّق قواعد الإشارات والأقواس بدقة (${cue}).`;
  } else if (badge.includes('أس') || badge.includes('جذر') || badge.includes('علمية')) {
    howApplied = `نختصر المضاعفات المتكررة بالأسس والجذور أو الصيغة العلمية a × 10^n (${cue}).`;
  } else if (badge.includes('هندس') || badge.includes('مساحة') || badge.includes('فيثاغورس') || badge.includes('دائرة')) {
    howApplied = `نحدد البعد المطلوب (طول أو مساحة أو حجم) ونطبّق القانون الهندسي المناسب بدقة (${cue}).`;
  } else if (badge.includes('ترتيب') || badge.includes('عمليات')) {
    howApplied = `ننظّم الحسابات بترتيب العمليات: الأقواس أولاً ثم الضرب والقسمة ثم الجمع والطرح (${cue}).`;
  } else {
    howApplied = `ننظّم العناصر والمعطيات خطوة بخطوة لنصل إلى نتيجة دقيقة وواضحة (${cue}).`;
  }

  let whyNeeded: string;
  if (/(طوب|مواد|موقع|مستودع|شحن|صناديق|مخزون|فاتورة)/.test(`${example.title} ${example.scenario}`)) {
    whyNeeded = 'حتى لا يحدث خطأ في تسجيل الكميات أو حساب التكاليف والمواد في الواقع.';
  } else if (
    (deck === 'life' && example.category === 'التكنولوجيا') ||
    /(خادم|برمج|منفذ|حاسوب|تقنية|ذكاء|سيبراني|شريحة)/.test(`${example.title} ${major}`)
  ) {
    whyNeeded = 'لضمان دقة القيم الرقمية داخل الأنظمة والشاشات والبرمجيات دون أي خلل.';
  } else if (deck === 'life' && example.category === 'الأعمال والتجارة') {
    whyNeeded = 'لتفادي أخطاء التسعير والجرد والمقارنة المالية وضمان وضوح التقارير.';
  } else if (deck === 'life' && example.category === 'الحياة اليومية') {
    whyNeeded = 'لتسهيل الحساب والمقارنة واتخاذ القرار اليومي بسرعة ودون التباس.';
  } else {
    whyNeeded = `لتوثيق الحسابات والقياسات في مجال ${major} بدقة وموثوقية عالية.`;
  }

  return {
    situationText: example.scenario,
    howApplied,
    whyNeeded,
  };
}
