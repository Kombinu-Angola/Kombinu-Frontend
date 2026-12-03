import { useMemo, useState } from "react";
import { AppShell } from "../../components/layout/AppShell";
import { Asset3D } from "../../components/ui/Asset3D";
import { Button3D, LinkButton3D } from "../../components/ui/Button3D";
import { Icon } from "../../components/ui/Icon";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { useToast } from "../../components/ui/Toast";
import {
  hrefDaTrilha,
  hrefDoItem,
  mensagemErroTrilha,
  type TrilhaItem,
} from "../../services/trilhaService";
import { useAccoesTrilhas, useTrilha } from "../../hooks/useTrilhas";

/** Ilustração decorativa da página (não depende da cadeira). */
const ASSET_DA_PAGINA = "kombi-student" as const;

type CourseScreenProps = {
  trilhaId?: string;
  itemId?: string;
};

/** Página da cadeira: publicação em destaque, próximos módulos e barra lateral de contexto. */
export default function CourseScreen({
  trilhaId: propTrilhaId,
  itemId: propItemId,
}: CourseScreenProps) {
  // Contexto da trilha ativa (via props ou query params ?trilhaId=...&itemId=...)
  const [trilhaContext] = useState<{ trilhaId?: string; itemId?: string }>(() => {
    if (propTrilhaId) return { trilhaId: propTrilhaId, itemId: propItemId };
    const params = new URLSearchParams(window.location.search);
    return {
      trilhaId: params.get("trilhaId") || undefined,
      itemId: params.get("itemId") || undefined,
    };
  });
  const { data: trilha, isPending, isError } = useTrilha(trilhaContext.trilhaId);
  const { concluirItem } = useAccoesTrilhas();
  const [completing, setCompleting] = useState(false);

  const toast = useToast();

  const currentItem = useMemo(() => {
    if (!trilha) return undefined;
    if (trilhaContext.itemId) {
      return trilha.itens.find((i) => i.id === trilhaContext.itemId);
    }
    return trilha.itens.find((i) => !i.concluido) || trilha.itens[0];
  }, [trilha, trilhaContext.itemId]);

  const completedItem = Boolean(currentItem?.concluido);
  const nextItem = useMemo<TrilhaItem | undefined>(() => {
    if (!trilha || !currentItem) return undefined;
    return trilha.itens[trilha.itens.findIndex((i) => i.id === currentItem.id) + 1];
  }, [trilha, currentItem]);

  async function handleCompleteItem() {
    if (!currentItem || completing) return;
    setCompleting(true);

    try {
      await concluirItem(currentItem.id);
      toast.show(
        nextItem
          ? `Módulo concluído! Próximo: ${nextItem.titulo}`
          : "Parabéns! Concluíste o último módulo desta trilha.",
      );
    } catch (err) {
      toast.show(
        mensagemErroTrilha(err, "Não foi possível registar a conclusão agora. Tenta novamente."),
      );
    } finally {
      setCompleting(false);
    }
  }

  // Próximos módulos: só os itens reais da trilha (não há módulos de exemplo).
  const upcomingModules = useMemo(() => {
    if (!trilha) return [];
    return trilha.itens
      .filter((i) => i.id !== currentItem?.id)
      .map((item) => ({
        id: item.id,
        title: item.titulo,
        summary:
          item.descricao ||
          (item.concluido
            ? "Módulo já concluído nesta trilha."
            : "Próximo passo na tua trilha de aprendizagem."),
        minutes: item.minutos,
        asset: ASSET_DA_PAGINA,
        href: hrefDoItem(item, trilha.id),
        concluido: item.concluido,
      }));
  }, [trilha, currentItem?.id]);

  if (isPending || !trilha || !currentItem) {
    const mensagem = isError
      ? "Não encontrámos esta trilha neste espaço."
      : trilha && !currentItem
        ? "Esta trilha ainda não tem módulos."
        : "A carregar o módulo...";
    return (
      <AppShell active="trilhas">
        <div className="mx-auto max-w-[720px] px-4 py-16 text-center">
          <p role={isError ? "alert" : "status"} className="text-body-lg text-text-secondary">
            {mensagem}
          </p>
          {(isError || (trilha && !currentItem)) && (
            <a href="/v2/trilhas" className="mt-4 inline-block font-bold text-primary underline">
              Ver as trilhas
            </a>
          )}
        </div>
      </AppShell>
    );
  }

  const trailFullHref = hrefDaTrilha(trilha.id);

  return (
    <AppShell active="trilhas">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-8 md:px-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:py-12">
        <div className="min-w-0">
          {/* Barra contextual da trilha ativa (progresso + conclusão de item) */}
          {trilha && (
            <section
              aria-label="Progresso na trilha"
              className="mb-6 rounded-3xl border-2 border-brand-ocean bg-surface-sky/50 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-overline text-primary uppercase">
                    Trilha em curso · {trilha.progressoPercentual ?? 0}%
                    concluída
                  </p>
                  <p className="truncate font-montserrat text-headline-h3 font-extrabold text-on-surface">
                    {trilha.titulo}
                  </p>
                </div>
                <a
                  href={trailFullHref}
                  className="inline-flex min-h-10 items-center gap-1 text-caption font-bold text-primary hover:underline"
                >
                  Mapa da trilha
                  <Icon name="arrow-right" size={14} />
                </a>
              </div>

              <div className="mt-3">
                <ProgressBar
                  value={trilha.itensConcluidos ?? 0}
                  max={Math.max(trilha.itens.length, 1)}
                  size="sm"
                  tone="ocean"
                  label="Progresso na trilha"
                  valueText={`${trilha.itensConcluidos ?? 0} de ${trilha.itens.length} itens`}
                />
              </div>

              {currentItem && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-cloud pt-3">
                  <span className="text-caption font-bold text-text-secondary">
                    Módulo atual:{" "}
                    <strong className="text-on-surface">
                      {currentItem.titulo}
                    </strong>
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {!completedItem ? (
                      currentItem.kind === "conteudo" ? (
                        <Button3D
                          disabled={completing}
                          onClick={handleCompleteItem}
                          leadingIcon={<Icon name="check" size={16} />}
                        >
                          {completing ? "A registar..." : "Concluir módulo"}
                        </Button3D>
                      ) : (
                        <span className="text-caption font-bold text-text-secondary">
                          Conclui-se sozinho ao responder.
                        </span>
                      )
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full bg-feedback-success-soft px-3 py-1.5 text-caption font-bold text-feedback-success-ink">
                          <Icon name="check" size={14} />
                          Concluído
                        </span>
                        {nextItem ? (
                          <LinkButton3D
                            href={hrefDoItem(nextItem, trilha.id)}
                            className="h-auto max-w-full py-2 text-left whitespace-normal"
                            trailingIcon={<Icon name="arrow-right" size={16} />}
                          >
                            Próximo: {nextItem.titulo}
                          </LinkButton3D>
                        ) : (
                          <LinkButton3D
                            href={trailFullHref}
                            trailingIcon={<Icon name="trophy" size={16} />}
                          >
                            Ver conclusão da trilha
                          </LinkButton3D>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          <article className="mb-12">
            <div className="mb-6 flex h-56 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-fixed to-surface-sky sm:h-72">
              <Asset3D name={ASSET_DA_PAGINA} alt="" size={120} priority />
            </div>
            <h1 className="mb-4 font-montserrat text-headline-h1-mobile text-balance text-on-surface sm:text-headline-h1">
              {currentItem.titulo}
            </h1>
            {currentItem.descricao && <p className="mb-5 text-body-lg text-text-secondary">{currentItem.descricao}</p>}
            <div className="flex flex-wrap gap-2">
              {currentItem.minutos > 0 && (
                <span className="rounded-full bg-surface-soft px-3 py-1 text-overline text-text-secondary uppercase tabular-nums">
                  {currentItem.minutos} min
                </span>
              )}
              {currentItem.xp > 0 && (
                <span className="rounded-full bg-surface-forest px-3 py-1 text-overline text-feedback-success uppercase tabular-nums">
                  +{currentItem.xp} XP
                </span>
              )}
            </div>
          </article>

          <section aria-labelledby="modules-title">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="modules-title"
                className="font-montserrat text-headline-h2 text-on-surface"
              >
                Próximos módulos
              </h2>
              <a
                href={trailFullHref}
                className="flex min-h-11 items-center gap-1 text-button text-primary uppercase hover:underline"
              >
                Ver a trilha completa
                <Icon name="arrow-right" size={16} />
              </a>
            </div>
            <ul className="flex flex-col gap-4">
              {upcomingModules.map((m) => (
                <li key={m.id}>
                  <a
                    href={m.href}
                    className="group flex gap-4 rounded-3xl border-2 border-border-cloud bg-surface-canvas p-4 transition-[translate,box-shadow,border-color] duration-200 ease-out-quint hover:-translate-y-1 hover:border-brand-ocean hover:shadow-clay-hover"
                  >
                    <span className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <span>
                        <span className="mb-1 flex items-center gap-2 font-montserrat text-headline-h3 font-extrabold text-on-surface group-hover:text-primary">
                          {m.title}
                          {m.concluido && (
                            <span className="rounded-md bg-feedback-success-soft px-2 py-0.5 text-overline text-feedback-success-ink uppercase">
                              Concluído
                            </span>
                          )}
                        </span>
                        <span className="block text-body-md text-text-secondary">
                          {m.summary}
                        </span>
                      </span>
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-overline text-text-tertiary uppercase tabular-nums">
                          {m.minutes > 0 ? `${m.minutes} min` : "Sem duração indicada"}
                        </span>
                        <span className="flex items-center gap-1 text-button text-primary uppercase">
                          {m.concluido ? "Rever" : "Ler e praticar"}
                          <Icon name="arrow-right" size={16} />
                        </span>
                      </span>
                    </span>
                    <span className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-surface-soft">
                      <Asset3D name={m.asset} alt="" size={64} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

      </div>
    </AppShell>
  );
}
