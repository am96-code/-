import {
  MAJOR_PRACTICAL_APPLICATIONS,
  type PracticalApplicationSegment,
} from './constants';
import labControlEngineerImg from '../assets/images/lab_control_engineer_1796610913161.jpg';
import architectBlueprintDeskImg from '../assets/images/architect_blueprint_desk_1796613224874.jpg';
import fieldEngineerBricksImg from '../assets/images/field_engineer_bricks_1796610913814.jpg';
import majorMechanicalGearsImg from '../assets/images/major_mechanical_gears_1796632002698.jpg';
import biomedicalLabTubesImg from '../assets/images/biomedical_lab_tubes_1796610914747.jpg';
import solarElectricalMeterImg from '../assets/images/solar_electrical_meter_1796613224415.jpg';
import majorRenewableSolarImg from '../assets/images/major_renewable_solar_1796632003695.jpg';
import techServerAnalyticsImg from '../assets/images/tech_server_analytics_1796610913911.jpg';
import majorCybersecurityNetworkImg from '../assets/images/major_cybersecurity_network_1796632003835.jpg';
import majorAiVisionImg from '../assets/images/major_ai_vision_1796632003849.jpg';
import majorCsAlgorithmsImg from '../assets/images/major_cs_algorithms_1796632004137.jpg';

export interface SpecialtyPreviewPoint {
  id: string;
  segments: PracticalApplicationSegment[];
}

export interface OnboardingSpecialtyPreviewData {
  majorLabel: string;
  imageUrl: string;
  imageAlt: string;
  sceneCaption: string;
  goalConnection: string;
  points: SpecialtyPreviewPoint[];
  isAiTailored?: boolean;
}

interface MajorVisualMeta {
  imageUrl: string;
  imageAlt: string;
  sceneCaption: string;
}

const MAJOR_VISUAL_META: Record<string, MajorVisualMeta> = {
  ميكاترونكس: {
    imageUrl: labControlEngineerImg,
    imageAlt: 'مهندس يضبط وحدة تحكم ومجسات حركة آلية في مختبر الميكاترونكس',
    sceneCaption: 'ضبط زوايا المفاصل وقراءات الحساسات في أنظمة التحكم والميكاترونكس',
  },
  معماري: {
    imageUrl: architectBlueprintDeskImg,
    imageAlt: 'طاولة رسم هندسي ومخطط معماري بأدوات القياس والتناسب',
    sceneCaption: 'تحويل النسب والزوايا الهندسية إلى مخططات وواجهات معمارية متزنة',
  },
  مدني: {
    imageUrl: fieldEngineerBricksImg,
    imageAlt: 'مهندس مدني يراجع كميات المواد والمناسيب في موقع الإنشاء',
    sceneCaption: 'حساب القوى والكميات والمناسيب لضمان أمان المنشآت والطرق',
  },
  ميكانيك: {
    imageUrl: majorMechanicalGearsImg,
    imageAlt: 'تروس معدنية دقيقة ومكبس وميكرومتر قياس على طاولة الورشة الميكانيكية',
    sceneCaption: 'تحليل نقل الحركة والعزوم والقياسات الدقيقة في التروس والمحركات',
  },
  'طبية حيوية': {
    imageUrl: biomedicalLabTubesImg,
    imageAlt: 'حوامل أنابيب فحص مخبرية وأجهزة قياس في مختبر الهندسة الطبية الحيوية',
    sceneCaption: 'ضبط القياسات الحيوية وترددات الإشارات والجرعات في الأجهزة الطبية',
  },
  كهربائية: {
    imageUrl: solarElectricalMeterImg,
    imageAlt: 'عداد كهربائي رقمي ولوحة قياس الجهد والتيار في نظام كهربائي',
    sceneCaption: 'تنظيم الجهد والتيار وزوايا الطور في الدوائر والشبكات الكهربائية',
  },
  'طاقة متجددة': {
    imageUrl: majorRenewableSolarImg,
    imageAlt: 'ألواح شمسية موجهة بدقة وتوربينات رياح مع مهندس يفحص العاكس الميداني',
    sceneCaption: 'حساب زوايا الإشعاع الشمسي وقدرة التوربينات لتعظيم إنتاج الطاقة',
  },
  'تقنية معلومات': {
    imageUrl: techServerAnalyticsImg,
    imageAlt: 'مراقبة الخوادم وشاشات تحليل الأداء وسعات التخزين في تقنية المعلومات',
    sceneCaption: 'قياس سعات التخزين ومعدلات الاستجابة لتشغيل الشبكات السحابية بكفاءة',
  },
  'امن سيبراني': {
    imageUrl: majorCybersecurityNetworkImg,
    imageAlt: 'مختبر شبكات وألياف ضوئية وشاشة مخطط عقد الشبكة في الأمن السيبراني',
    sceneCaption: 'تطبيق الأسس والاحتمالات وتحليل الإشارات لحماية الشبكات والبيانات',
  },
  'ذكاء اصطناعي': {
    imageUrl: majorAiVisionImg,
    imageAlt: 'مستشعر رؤية حاسوبية ومكعبات معايرة هندسية وإحداثيات في مختبر الذكاء الاصطناعي',
    sceneCaption: 'تمثيل البيانات بالمتجهات ومعدلات التغير والاحتمالات لبناء النماذج الذكية',
  },
  'علوم حاسوب': {
    imageUrl: majorCsAlgorithmsImg,
    imageAlt: 'حاسوب محمول يعرض رسوماً بيانية وهياكل بيانات إلى جانب دفتر معادلات في علوم الحاسوب',
    sceneCaption: 'ربط الدوال والهندسة التحليلية والمنطق الرياضي بتصميم الخوارزميات',
  },
};

export function buildGoalConnectionText(majorLabel: string, goal: string): string {
  const cleanGoal = goal.trim();
  if (cleanGoal === 'تعويض فجوات الثانوية') {
    return `تثبيت القواعد التأسيسية من الأعداد والنسب إلى المعادلات والدوال يمنحك انطلاقة واثقة في مقررات ${majorLabel} دون أي تعثر.`;
  }
  if (cleanGoal === 'ربط الأساسيات بسوق العمل') {
    return `كل عملية تصميم أو قياس ميداني في مشاريع ${majorLabel} تبدأ من فهمك الدقيق للكميات والنسب والمتجهات والدوال.`;
  }
  if (cleanGoal === 'التمكن قبل المواد المتقدمة') {
    return `إتقان هذه الأساسيات الآن يجعل قوانين ${majorLabel} المتقدمة واضحة وسهلة الاستنتاج بدل الاعتماد على الحفظ المجرد.`;
  }
  if (cleanGoal === 'صناعة عقلية هندسية متكاملة') {
    return `بناء الحدس الرياضي والفيزيائي يدرّب ذهنك على تفكيك مشكلات ${majorLabel} إلى علاقات وأرقام قابلة للحل.`;
  }
  if (cleanGoal.length >= 3) {
    return `لتحقيق هدفك («${cleanGoal}»)، تشكّل هذه الأساسيات الرياضية والفيزيائية اللغة اليومية لفهم تطبيقات ${majorLabel}.`;
  }
  return `تربط هذه الأساسيات بين القواعد الرياضية والفيزيائية والتطبيق العملي المباشر في تخصص ${majorLabel}.`;
}

export function getCuratedOnboardingPreview(
  majorLabel: string,
  goal: string
): OnboardingSpecialtyPreviewData {
  const visual = MAJOR_VISUAL_META[majorLabel] ?? MAJOR_VISUAL_META['ميكاترونكس'];
  const baseExamples = MAJOR_PRACTICAL_APPLICATIONS[majorLabel] ?? [];

  return {
    majorLabel,
    imageUrl: visual.imageUrl,
    imageAlt: visual.imageAlt,
    sceneCaption: visual.sceneCaption,
    goalConnection: buildGoalConnectionText(majorLabel, goal),
    points: baseExamples.map((item) => ({
      id: item.id,
      segments: item.segments,
    })),
    isAiTailored: false,
  };
}
