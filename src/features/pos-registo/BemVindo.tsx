import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { FlowLayout } from "@/components/fluxo/flow";
import { ArrowRightIcon, BookIcon, SparkIcon, TargetIcon } from "@/components/fluxo/icons";
import { ScreenTitle } from "@/components/fluxo/layout";
import { useAuth } from "../../contexts/AuthContext";
import { destinoPorPapel } from "../../lib/destinoPosLogin";
import { FLUXO_MOCKS } from "../../lib/fluxoFlags";

type Caminho = { id: string; icone: ReactNode; titulo: string; descricao: string; href: string };

const CLASSE_CARTAO =
  "flex min-h-16 items-center gap-4 rounded-[28px] bg-kombinu-surface p-5 text-left transition-colors hover:bg-neutral-100 focus-ring";

/**
 * Primeiro ecrã a seguir ao registo: três caminhos, sem pressa. O estudante escolhe por onde começar;
 * quem quer criar vai ao credenciamento (o envio da candidatura ainda está desligado e esse ecrã diz-o).
 * Quem já tem escola (membership) não passa por aqui: segue para o ecrã do seu papel.
 */
export default function BemVindo() {
  const { usuario, loading } = useAuth();
  if (loading) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  const painel = destinoPorPapel(usuario);
  if ((usuario.memberships ?? []).length > 0 || usuario.tipo !== "aprendiz") return <Navigate to={painel} replace />;

  const nome = usuario.nome.trim().split(/\s+/)[0] ?? "";
  const caminhos: Caminho[] = [
    {
      id: "materiais", icone: <BookIcon className="size-6" />, titulo: "Ver os materiais",
      descricao: "Sebentas e resumos da tua cadeira, feitos por quem já a fez.", href: "/v2/marketplace",
    },
    {
      id: "prova", icone: <TargetIcon className="size-6" />, titulo: "Preparar a minha prova",
      descricao: "Treina com simulados e vê o que ainda precisas de estudar.", href: FLUXO_MOCKS ? "/v2/preparar" : "/v2/desafio",
    },
    {
      id: "criador", icone: <SparkIcon className="size-6" />, titulo: "Quero ser criador",
      descricao: "Candidata-te para publicar os teus materiais e simulados.", href: "/v2/credenciamento",
    },
  ];

  return (
    <FlowLayout>
      <ScreenTitle align="center" subtitle="Escolhe por onde queres começar. Podes mudar quando quiseres.">
        {nome ? `Bem-vindo, ${nome}` : "Bem-vindo"}
      </ScreenTitle>
      <ul className="mt-8 flex flex-col gap-3">
        {caminhos.map((c) => (
          <li key={c.id}>
            <Link to={c.href} className={CLASSE_CARTAO}>
              <span className="text-kombinu-blue" aria-hidden="true">{c.icone}</span>
              <span className="flex-1">
                <span className="block font-display font-bold">{c.titulo}</span>
                <span className="block text-sm leading-relaxed text-neutral-600">{c.descricao}</span>
              </span>
              <ArrowRightIcon className="size-5 shrink-0 text-neutral-600" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center">
        <Link to={painel} className="rounded-sm text-sm font-semibold text-kombinu-blue underline-offset-4 hover:underline focus-ring">
          Ir ao meu painel
        </Link>
      </p>
    </FlowLayout>
  );
}
