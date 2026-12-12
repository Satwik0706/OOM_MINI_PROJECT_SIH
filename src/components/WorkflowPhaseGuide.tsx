import React, { useEffect, useRef } from 'react';
import { BookOpen, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { AcquisitionProject, WorkflowStageId } from '../types/nlams';
import { getStageMeta, WORKFLOW_PHASES, WORKFLOW_STAGES } from '../data/nlamsData';

interface WorkflowPhaseGuideProps {
  project: AcquisitionProject;
  highlightedStageId: WorkflowStageId;
  onSelectStage: (stageId: WorkflowStageId) => void;
  onResetToProjectStage: () => void;
}

/**
 * Right-side hardcoded statutory guide displaying all 4 phases and 8 steps.
 * Automatically highlights the active phase and step whenever a state/project or step is clicked.
 */
export const WorkflowPhaseGuide: React.FC<WorkflowPhaseGuideProps> = ({
  project,
  highlightedStageId,
  onSelectStage,
  onResetToProjectStage,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stepCardRefs = useRef<Partial<Record<WorkflowStageId, HTMLButtonElement | null>>>({});
  const isFirstRender = useRef(true);

  const projectStageMeta = getStageMeta(project.stage);
  const highlightedMeta = getStageMeta(highlightedStageId);
  const isInspectingDifferentStep = highlightedStageId !== project.stage;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const container = scrollContainerRef.current;
    const targetCard = stepCardRefs.current[highlightedStageId];
    if (!container || !targetCard) return;

    const containerRect = container.getBoundingClientRect();
    const cardRect = targetCard.getBoundingClientRect();
    const offsetTop = cardRect.top - containerRect.top + container.scrollTop;

    container.scrollTo({
      top: Math.max(0, offsetTop - 24),
      behavior: 'smooth',
    });
  }, [highlightedStageId, project.id]);

  return (
    <aside className="rounded-3xl border border-ivory-border bg-ivory-surface p-5 shadow-card lg:sticky lg:top-24 flex flex-col gap-4">
      <div className="border-b border-ivory-border pb-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage text-[#fafbf3]">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-sage-deep leading-tight">
                Acquisition Phases &amp; Legal Guide
              </h3>
              <p className="text-[11px] font-medium text-sage">
                RFCTLARR 2013 &amp; NH Act Statutory Stages
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sage/30 bg-[#f6f7ea] px-3 py-2 text-xs">
          <div className="min-w-0">
            <span className="font-bold text-sage-deep">{project.state}</span>
            <span className="text-sage"> • </span>
            <span className="font-semibold text-sage-dark">
              Step {highlightedMeta.order}/8 ({highlightedMeta.shortLabel})
            </span>
          </div>
          {isInspectingDifferentStep ? (
            <button
              type="button"
              onClick={onResetToProjectStage}
              className="inline-flex items-center gap-1 rounded-full bg-sage px-2.5 py-1 text-[11px] font-semibold text-[#fafbf3] hover:bg-sage-muted"
            >
              <RotateCcw className="h-3 w-3" />
              Current (Step {projectStageMeta.order})
            </button>
          ) : (
            <span className="rounded-full bg-sage/15 px-2.5 py-0.5 text-[11px] font-bold text-sage-deep">
              Phase {highlightedMeta.phaseOrder} Highlighted
            </span>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="space-y-4 lg:max-h-[calc(100vh-16rem)] lg:overflow-y-auto pr-1"
      >
        {WORKFLOW_PHASES.map((phase) => {
          const phaseStages = WORKFLOW_STAGES.filter((s) => s.phaseOrder === phase.order);
          const isPhaseHighlighted = highlightedMeta.phaseOrder === phase.order;

          return (
            <section
              key={phase.order}
              className={`rounded-2xl border p-3.5 transition-all ${
                isPhaseHighlighted
                  ? 'border-sage bg-gradient-to-br from-[#f6f7ea] to-[#eef1da] ring-1 ring-sage/30 shadow-sm'
                  : 'border-ivory-border/80 bg-ivory-elevated/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-sage-deep">
                  {phase.title}
                </h4>
                {isPhaseHighlighted && (
                  <span className="shrink-0 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-[#fafbf3]">
                    ACTIVE PHASE
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {phaseStages.map((st) => {
                  const isHighlighted = st.id === highlightedStageId;
                  const isProjectCurrent = st.id === project.stage;
                  const isDone =
                    st.order < projectStageMeta.order || project.stage === 'POSSESSION_HANDED';

                  return (
                    <button
                      key={st.id}
                      type="button"
                      ref={(el) => {
                        stepCardRefs.current[st.id] = el;
                      }}
                      onClick={() => onSelectStage(st.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-all ${
                        isHighlighted
                          ? 'border-sage border-l-4 border-l-sage bg-[#fafbf3] ring-2 ring-sage/35 shadow-sm'
                          : isDone
                          ? 'border-status-ok/35 bg-status-ok/5 hover:border-sage/60'
                          : 'border-ivory-border bg-[#fafbf3]/75 opacity-85 hover:opacity-100 hover:border-sage/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-extrabold ${
                              isHighlighted ? 'text-sage-deep' : 'text-sage-dark'
                            }`}
                          >
                            Step {st.order}: {st.shortLabel}
                          </span>
                          <span className="rounded-md bg-ivory-wash/90 px-1.5 py-0.5 text-[10px] font-semibold text-sage-dark">
                            {st.legalRef}
                          </span>
                        </div>

                        {isHighlighted ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isProjectCurrent && project.stage === 'POSSESSION_HANDED'
                                ? 'bg-status-ok/15 text-status-ok'
                                : 'bg-sage text-[#fafbf3]'
                            }`}
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            {isProjectCurrent
                              ? project.stage === 'POSSESSION_HANDED'
                                ? `${project.state} • Completed`
                                : `${project.state} • Active`
                              : 'Selected Step'}
                          </span>
                        ) : isDone ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-status-ok">
                            <CheckCircle2 className="h-3 w-3" />
                            Done
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-sage">Upcoming</span>
                        )}
                      </div>

                      <p
                        className={`mt-2 text-xs leading-relaxed ${
                          isHighlighted ? 'text-sage-deep' : 'text-sage-dark'
                        }`}
                      >
                        <strong className="font-bold text-sage-deep">What happens:</strong>{' '}
                        {st.whatHappens}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </aside>
  );
};
