import type { VendorRole } from './types';

export interface CategoryMeta {
  role: VendorRole;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  image: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    role: 'showroom',
    label: 'معارض الأثاث',
    shortLabel: 'معارض',
    description: 'أثاث متكامل وغرف نوم وصالونات جاهزة للمعاينة والشراء',
    icon: 'Armchair',
    image:
      'https://images.pexels.com/photos/8092191/pexels-photo-8092191.jpeg?auto=compress&cs=tinysrgb&w=1200',
    subcategories: ['أثاث متكامل', 'غرف نوم', 'صالونات مودرن وكلاسيك', 'أنتريهات وركن', 'غرف سفرة', 'مطابخ ودريسنج روم', 'أثاث مكتبي وفندقي'],
  },
  {
    role: 'workshop',
    label: 'ورش التصنيع والعمولة',
    shortLabel: 'ورش',
    description: 'ورش تصنع لك أي قطعة أثاث بالقياس حسب طلبك',
    icon: 'Hammer',
    image:
      'https://images.pexels.com/photos/5711766/pexels-photo-5711766.jpeg?auto=compress&cs=tinysrgb&w=1200',
    subcategories: ['أثاث متكامل', 'غرف نوم', 'صالونات مودرن وكلاسيك', 'أنتريهات وركن', 'غرف سفرة', 'مطابخ ودريسنج روم', 'أثاث مكتبي وفندقي'],
  },
  {
    role: 'materials',
    label: 'الخامات والمون',
    shortLabel: 'خامات',
    description: 'أخشاب، قشرة، بويات وإكسسوارات بأسعار الجملة',
    icon: 'TreePine',
    image:
      'https://images.pexels.com/photos/12278586/pexels-photo-12278586.jpeg?auto=compress&cs=tinysrgb&w=1200',
    subcategories: [
      'أخشاب طبيعية وألواح (زان، أرو، كونتر، MDF)',
      'قشرة خشبية (طبيعية وصناعية) وغراء ومواد كبس',
      'بويات ومواد دهان',
      'إكسسوارات ومفصلات ومقابض',
      'أقمشة تنجيد وستائر وجلود',
      'إسفنج وفايبر ومستلزمات تنجيد',
      'رخام وجرانيت',
      'مستلزمات تغليف وشحن',
    ],
  },
  {
    role: 'craftsman',
    label: 'الصنايعية والمقاولون',
    shortLabel: 'صنايعية',
    description: 'نجارين، أويمجية، منجدين وأستورجية بأيدي خبيرة',
    icon: 'Wrench',
    image:
      'https://images.pexels.com/photos/313776/pexels-photo-313776.jpeg?auto=compress&cs=tinysrgb&w=1200',
    subcategories: [
      'نجار موبيليا',
      'قشّار / أشراجي (كبس وتلبيس قشرة)',
      'أويمجي (حفر يدوي وماكينات CNC)',
      'استورجي ودهانات (دوكو ولاكيه وأستر)',
      'منجد أفرنجي وبلدي',
      'فني تركيبات ومطابخ ودريسنج',
      'فني زجاج ومرايات وشطف',
      'فني صيانة وتجديد أثاث',
    ],
  },
];

export const ROLE_OPTIONS: { value: VendorRole; label: string }[] = [
  { value: 'showroom', label: 'معرض أثاث' },
  { value: 'workshop', label: 'ورشة تصنيع' },
  { value: 'materials', label: 'محل خامات ومون' },
  { value: 'craftsman', label: 'صنايعي / حرفي' },
  { value: 'client', label: 'عميل / زائر (للتصفح وطلب التسعير)' },
];

export const HERO_IMAGE =
  'https://images.pexels.com/photos/8135491/pexels-photo-8135491.jpeg?auto=compress&cs=tinysrgb&w=1920';

export function categoryMeta(role: VendorRole): CategoryMeta {
  return (
    CATEGORIES.find((c) => c.role === role) ?? {
      role,
      label: 'العملاء',
      shortLabel: 'عملاء',
      description: '',
      icon: 'Users',
      image: '',
      subcategories: [],
    }
  );
}

export function roleLabel(role: VendorRole): string {
  if (role === 'client') return 'عميل';
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? categoryMeta(role).label;
}

export function formatEGP(price: number): string {
  return `${price.toLocaleString('en-US')} ج.م`;
}
