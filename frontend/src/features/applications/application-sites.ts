import cathoLogo from "@/features/applications/logos/catho.png";
import gupyLogo from "@/features/applications/logos/gupy.png";
import indeedLogo from "@/features/applications/logos/indeed.png";
import infojobsLogo from "@/features/applications/logos/infojobs.png";
import linkedinLogo from "@/features/applications/logos/linkedin.png";
import vagasLogo from "@/features/applications/logos/vagas.png";
import workableLogo from "@/features/applications/logos/workable.png";

// Each link opens the page where the site lists the applications of the person.
// Signed-out visitors go through the login of the site first.
export const APPLICATION_SITES = [
  {
    name: "LinkedIn",
    logo: linkedinLogo,
    url: "https://www.linkedin.com/jobs-tracker/?stage=applied",
  },
  {
    name: "Gupy",
    logo: gupyLogo,
    url: "https://portal.gupy.io/my/applications",
  },
  {
    name: "Indeed",
    logo: indeedLogo,
    url: "https://myjobs.indeed.com/applied",
  },
  {
    name: "InfoJobs",
    logo: infojobsLogo,
    url: "https://www.infojobs.com.br/candidate/match/list.aspx",
  },
  {
    name: "Catho",
    logo: cathoLogo,
    url: "https://www.catho.com.br/area-candidato/metricas/cvs-enviados",
  },
  {
    name: "Vagas.com",
    logo: vagasLogo,
    url: "https://www.vagas.com.br/move_to?servico=historico_candidato",
  },
  {
    name: "Workable",
    logo: workableLogo,
    url: "https://jobs.workable.com/profile/applied-jobs",
  },
];
