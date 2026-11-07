export interface Company {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  fullName?: string;
  category?: string;
}

export const companies: Company[] = [
  {
    id: "1",
    name: "SoftwareONE",
    logoUrl: "/companies/logo-1.png",
    websiteUrl: "https://www.softwareone.com",
  },
  {
    id: "2",
    name: "KRONES",
    logoUrl: "/companies/logo-2.png",
    websiteUrl: "https://www.krones.com",
  },
  {
    id: "3",
    name: "Westbridge",
    logoUrl: "/companies/logo-3.png",
    websiteUrl: "https://www.westbridge-advisory.com",
  },
  {
    id: "4",
    name: "Symrise",
    logoUrl: "/companies/logo-4.png",
    websiteUrl: "https://www.symrise.com",
  },
  {
    id: "5",
    name: "Audi",
    logoUrl: "/companies/logo-5.png",
    websiteUrl: "https://www.audi.com",
  },
  {
    id: "6",
    name: "TSCNET Services",
    logoUrl: "/companies/logo-6.png",
    websiteUrl: "https://www.tscnet.eu",
  },
  {
    id: "7",
    name: "think-cell",
    logoUrl: "/companies/logo-7.png",
    websiteUrl: "https://www.think-cell.com",
  },
  {
    id: "8",
    name: "TRB Chemedica",
    logoUrl: "/companies/logo-8.png",
    websiteUrl: "https://www.trbchemedica.de",
  },
  {
    id: "9",
    name: "ICIG",
    logoUrl: "/companies/logo-9.png",
    websiteUrl: "https://www.icig-group.com",
  },
  {
    id: "10",
    name: "Harrer Ingenieure",
    logoUrl: "/companies/logo-10.png",
    websiteUrl: "https://www.harrer-ing.de",
  },
  {
    id: "11",
    name: "AMSilk",
    logoUrl: "/companies/logo-11.png",
    websiteUrl: "https://www.amsilk.com",
  },
  {
    id: "13",
    name: "ARMEDANGELS",
    logoUrl: "/companies/logo-13.png",
    websiteUrl: "https://www.armedangels.com",
  },
  {
    id: "14",
    name: "IDnow",
    logoUrl: "/companies/logo-14.png",
    websiteUrl: "https://www.idnow.io",
  },
];
