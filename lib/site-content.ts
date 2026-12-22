export interface WorkItem {
  slug: string;
  title: string;
  client: string;
  location: string;
  category: string;
  tags: string[];
  image: string;
  url: string;
  summary: string;
}

export interface ThemeItem {
  slug: string;
  title: string;
  category: string;
  image: string;
  previewUrl: string;
  description: string;
  highlights: string[];
}

export interface TestimonialItem {
  name: string;
  role: string;
  tagline: string;
  quote: string;
  image: string;
}

export const WORKS: WorkItem[] = [
  {
    slug: "parudeesa-wayanad",
    title: "Parudeesa Plantation Pool Villa",
    client: "Parudeesa Resort (Sajna)",
    location: "Vaduvanchal, Wayanad",
    category: "Resort & Hospitality Website",
    tags: ["Resort Website", "Wayanad", "Hospitality"],
    image: "/work/parudeesa.png",
    url: "https://www.parudeesaplantation.com/",
    summary:
      "An intimate plantation pool villa resort website in Vaduvanchal, Wayanad featuring villa showcases, estate gallery, and instant WhatsApp booking inquiries.",
  },
  {
    slug: "dot-in-college-project",
    title: "DOT-IN AI Music Platform",
    client: "Ernakulam College Students",
    location: "Ernakulam, Kerala",
    category: "College Project · Web App",
    tags: ["College Project", "Ernakulam", "Web App"],
    image: "/work/dot.png",
    url: "https://dot-in.vercel.app/",
    summary:
      "A modern AI-powered music discovery and streaming web application engineered as a custom college project for students in Ernakulam.",
  },
];

export const THEMES: ThemeItem[] = [


   {
    slug: "glam-factor-salon",
    title: "The Glam Factor — Salon & Grooming Studio",
    category: "Beauty Salon & Grooming",
    image: "/themes/saloon.png",
    previewUrl: "https://saloon-themee.vercel.app/",
    description:
      "High-contrast beauty lounge and grooming studio theme highlighting multi-floor spaces, service menus, lookbooks, and appointment booking.",
    highlights: ["Service Menu", "Lookbook Gallery", "Booking CTA"],
  },

    {
    slug: "tours-and-travels",
    title: "Tours & Travels — Curated Global Journeys",
    category: "Travel & Tourism",
    image: "/themes/tours.png",
    previewUrl: "https://tours-and-travelss.vercel.app/",
    description:
      "Immersive travel agency website theme designed for bespoke tour packages, destination highlights, and quick trip inquiry leads.",
    highlights: ["Tour Packages", "Destination Showcase", "Lead Capture"],
  },

   {
    slug: "hardware-curtains-store",
    title: "Hardware, Curtains & Home Living Store",
    category: "Retail & Building Supplies",
    image: "/themes/hardware.png",
    previewUrl: "https://hardware-and-curtons-theme.vercel.app/",
    description:
      "Clean product showcase storefront built for hardware, tools, curtains, and home living shops with direct WhatsApp product inquiry support.",
    highlights: ["Catalog Grid", "WhatsApp Inquiry", "Mobile Fast"],
  },


 
 
 
   {
    slug: "modern-dental-clinic",
    title: "Modern Dental Clinic & Aesthetic Care",
    category: "Healthcare & Dental",
    image: "/themes/dental.png",
    previewUrl: "https://dental-theme.vercel.app/",
    description:
      "Clean clinical healthcare theme built for dental practices, cosmetic dentistry, doctor profiles, and patient appointment scheduling.",
    highlights: ["Treatment Pages", "Appointment Flow", "Clean Trust UI"],
  },
 
 
 
 
  {
    slug: "warrior-tattoo-studio",
    title: "Warrior Tattoo Studio — Art & Bookings",
    category: "Tattoo Art & Studio",
    image: "/themes/tattoo.png",
    previewUrl: "https://warrior-tattoo-studio.vercel.app/",
    description:
      "Bold dark-accent portfolio and booking theme crafted for tattoo studios, custom artwork galleries, and artist session inquiries.",
    highlights: ["Portfolio Showcase", "Session Booking", "Bold Visuals"],
  },
  {
    slug: "nj-works-3d-studio",
    title: "NJ Works — 3D Interactive Studio",
    category: "3D Web & Creative Agency",
    image: "/themes/3d.png",
    previewUrl: "https://nj-works.vercel.app/",
    description:
      "Futuristic dark-canvas 3D particle and WebGL agency theme built for interactive portfolios, smooth 60fps animations, and high-tech studio showcases.",
    highlights: ["3D Particle UI", "60FPS Motion", "Agency Portfolio"],
  },
 
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Sajna",
    role: "Parudeesa Plantation Pool Villa, Wayanad",
    tagline:
      "Showcased our Wayanad resort beautifully and boosted direct guest inquiries.",
    quote:
      "Working with ZYWEBS on the Parudeesa website was effortless. They captured the calm plantation atmosphere of our Wayanad pool villas and built a fast, clean site that brings us direct bookings.",
    image: "/work/parudeesa.png",
  },
  {
    name: "Ernakulam College Team",
    role: "DOT-IN · College Project, Ernakulam",
    tagline:
      "Sharp UI, smooth performance, and timely delivery for our college project.",
    quote:
      "ZYWEBS turned our DOT-IN concept into a polished, modern web application for our Ernakulam college project. The design, responsiveness, and overall execution exceeded expectations.",
    image: "/work/dot.png",
  },
];
