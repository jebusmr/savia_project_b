
import { notFound } from "next/navigation";
import Link from "next/link";

import SpecialistHero from "@/components/specialists/SpecialistHero";
import TrustCard from "@/components/specialists/TrustCard";
import PracticalInfo from "@/components/specialists/PracticalInfo";
import AboutSpecialist from "@/components/specialists/AboutSpecialist";
import AttentionAreasSection from "@/components/specialists/AttentionAreasSection";
import ExperienceSection from "@/components/specialists/ExperienceSection";
import EducationSection from "@/components/specialists/EducationSection";
import CertificationsSection from "@/components/specialists/CertificationsSection";
import LocationSection from "@/components/specialists/LocationSection";
import ReviewsSection from "@/components/specialists/ReviewsSection";
import AwardsSection from "@/components/specialists/AwardsSection";

import { prisma } from "@/lib/prisma";
import { transformSpecialist } from "@/lib/transformers/specialist";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    returnTo?: string;
  }>;
}

export default async function SpecialistPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { returnTo } = await searchParams;

  const backUrl =
    returnTo &&
    returnTo.startsWith("/especialistas") &&
    !returnTo.startsWith("//")
      ? returnTo
      : "/especialistas";

  // Consultamos directamente al especialista en MariaDB.

  const specialist = await prisma.specialist.findUnique({
    where: {
      id,
    },

    include: {
      specialistprofile: true,

      specialisteducation: {
        orderBy: {
          createdAt: "asc",
        },
      },

      specialistexperience: {
        orderBy: {
          createdAt: "asc",
        },
      },

      specialistcertification: {
        orderBy: {
          createdAt: "asc",
        },
      },

      specialistaward: {
        orderBy: {
          createdAt: "asc",
        },
      },

      specialistverification: true,

      specialty: {
        where: {
          status: "ACTIVE",
        },
        orderBy: {
          order: "asc",
        },
      },

      sociallink: {
        orderBy: {
          createdAt: "asc",
        },
      },

      specialistoffice: {
        include: {
          office: {
            include: {
              address: true,
            },
          },
        },
      },

      specialistservice: {
        where: {
          status: "ACTIVE",
        },
        include: {
          service: true,
        },
      },

      specialistattentionarea: {
        include: {
          attentionarea: {
            include: {
              specialty: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },

      availability: {
        where: {
          status: "ACTIVE",
        },
        orderBy: [
          {
            dayOfWeek: "asc",
          },
          {
            startTime: "asc",
          },
        ],
      },
    },
  });

  if (!specialist) {
    notFound();
  }

  // Transformamos los datos para los componentes visuales.

  const specialistData = transformSpecialist(specialist);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 pt-6">
        <Link
         href={backUrl}
          className="inline-flex items-center text-sm font-medium text-emerald-700 transition hover:text-emerald-800"
        >
          ← Volver a especialistas
        </Link>
      </div>

      <SpecialistHero specialist={specialistData} />

      <TrustCard specialist={specialistData} />

      <PracticalInfo specialist={specialistData} />

      <AboutSpecialist specialist={specialistData} />

      <AttentionAreasSection specialist={specialistData} />

      <ExperienceSection specialist={specialistData} />

      <EducationSection specialist={specialistData} />

      <CertificationsSection specialist={specialistData} />

      <AwardsSection specialist={specialistData} />

      <LocationSection specialist={specialistData} />

      <ReviewsSection />
    </main>
  );
}
