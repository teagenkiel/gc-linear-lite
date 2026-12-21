export type GridSection = "done" | "in-flight" | "backlog";

const SECTION_ORDER: Record<GridSection, number> = {
  done: 0,
  "in-flight": 1,
  backlog: 2,
};

function isWrappingSection(section: GridSection): boolean {
  return section === "done" || section === "backlog";
}

function isGridSection(value: string | undefined): value is GridSection {
  return value === "done" || value === "in-flight" || value === "backlog";
}

export type ArrowDirection = "left" | "right" | "up" | "down";

export type PositionedCard = {
  taskId: string;
  section: GridSection;
  /** Visual coordinates relative to the grid root (invariant to vertical page scroll). */
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
  /** Horizontal center within the section's scroll content (invariant to horizontal scroll). */
  contentX: number;
  /** Vertical center within the section's scroll content (invariant to vertical scroll). */
  contentY: number;
};

export type VisualRow = {
  section: GridSection;
  centerY: number;
  cards: Array<PositionedCard>;
};

const MIN_ROW_TOLERANCE_PX = 24;

function getRowTolerance(card: PositionedCard): number {
  const cardHeight = Math.max(0, card.bottom - card.top);
  return Math.max(MIN_ROW_TOLERANCE_PX, cardHeight * 0.5);
}

function getCardX(card: PositionedCard, useContentX: boolean): number {
  return useContentX ? card.contentX : card.centerX;
}

function getCardY(card: PositionedCard, useContentY: boolean): number {
  return useContentY ? card.contentY : card.centerY;
}

function groupSectionIntoRows(
  section: GridSection,
  sectionCards: ReadonlyArray<PositionedCard>,
): Array<VisualRow> {
  if (sectionCards.length === 0) {
    return [];
  }

  const sortedByY = [...sectionCards].sort(
    (a, b) => a.contentY - b.contentY || a.centerX - b.centerX,
  );

  const rows: Array<VisualRow> = [];

  for (const card of sortedByY) {
    const tolerance = getRowTolerance(card);
    const currentRow = rows.at(-1);

    if (
      currentRow &&
      Math.abs(card.contentY - currentRow.centerY) <= tolerance
    ) {
      const nextCount = currentRow.cards.length + 1;
      currentRow.centerY =
        (currentRow.centerY * currentRow.cards.length + card.contentY) /
        nextCount;
      currentRow.cards.push(card);
    } else {
      rows.push({
        section,
        centerY: card.contentY,
        cards: [card],
      });
    }
  }

  for (const row of rows) {
    row.cards.sort((a, b) => a.centerX - b.centerX || a.left - b.left);
  }

  return rows;
}

export function groupCardsIntoVisualRows(
  cards: ReadonlyArray<PositionedCard>,
): Array<VisualRow> {
  const doneCards = cards.filter((card) => card.section === "done");
  const inFlightCards = cards.filter((card) => card.section === "in-flight");
  const backlogCards = cards.filter((card) => card.section === "backlog");

  return [
    ...groupSectionIntoRows("done", doneCards),
    ...groupSectionIntoRows("in-flight", inFlightCards),
    ...groupSectionIntoRows("backlog", backlogCards),
  ];
}

function findCardLocation(
  rows: ReadonlyArray<VisualRow>,
  taskId: string,
): {
  rowIndex: number;
  colIndex: number;
  row: VisualRow;
  card: PositionedCard;
} | null {
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex];
    if (!row) {
      continue;
    }

    const colIndex = row.cards.findIndex((card) => card.taskId === taskId);
    const card = colIndex === -1 ? undefined : row.cards[colIndex];
    if (card) {
      return { rowIndex, colIndex, row, card };
    }
  }

  return null;
}

function findClosestInRowByX(
  row: VisualRow,
  targetX: number,
  useContentX = false,
): PositionedCard | null {
  let bestCard: PositionedCard | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const card of row.cards) {
    const cardX = getCardX(card, useContentX);
    const distance = Math.abs(cardX - targetX);
    const isCloser =
      distance < bestDistance ||
      (distance === bestDistance &&
        bestCard !== null &&
        cardX < getCardX(bestCard, useContentX));

    if (isCloser) {
      bestDistance = distance;
      bestCard = card;
    }
  }

  return bestCard;
}

function getAdjacentWrappedEdgeCard(
  rows: ReadonlyArray<VisualRow>,
  rowIndex: number,
  section: GridSection,
  direction: "left" | "right",
): string | null {
  const adjacentRow =
    direction === "right" ? rows[rowIndex + 1] : rows[rowIndex - 1];
  if (!adjacentRow || adjacentRow.section !== section) {
    return null;
  }

  const edgeCard =
    direction === "right" ? adjacentRow.cards[0] : adjacentRow.cards.at(-1);
  return edgeCard?.taskId ?? null;
}

function findNearestHorizontal(
  rows: ReadonlyArray<VisualRow>,
  anchor: PositionedCard,
  direction: "left" | "right",
  sameRowTolerance: number,
): string | null {
  const rowIndex = rows.findIndex(
    (row) =>
      row.section === anchor.section &&
      Math.abs(row.centerY - anchor.contentY) <= sameRowTolerance,
  );
  const row = rowIndex === -1 ? undefined : rows[rowIndex];
  if (!row) {
    return null;
  }

  const candidate =
    direction === "right"
      ? row.cards.find((card) => card.contentX >= anchor.contentX - 1)
      : row.cards.findLast((card) => card.contentX <= anchor.contentX + 1);
  if (candidate) {
    return candidate.taskId;
  }

  if (isWrappingSection(row.section)) {
    return getAdjacentWrappedEdgeCard(rows, rowIndex, row.section, direction);
  }

  return null;
}

function isRowInVerticalDirection(
  row: VisualRow,
  anchor: PositionedCard,
  direction: "up" | "down",
  sameRowTolerance: number,
): boolean {
  if (direction === "down") {
    if (SECTION_ORDER[row.section] > SECTION_ORDER[anchor.section]) {
      return true;
    }
    return (
      row.section === anchor.section &&
      row.centerY > anchor.contentY + sameRowTolerance
    );
  }

  if (SECTION_ORDER[row.section] < SECTION_ORDER[anchor.section]) {
    return true;
  }
  return (
    row.section === anchor.section &&
    row.centerY < anchor.contentY - sameRowTolerance
  );
}

function findNearestVertical(
  rows: ReadonlyArray<VisualRow>,
  anchor: PositionedCard,
  direction: "up" | "down",
  sameRowTolerance: number,
): string | null {
  const targetRow =
    direction === "down"
      ? rows.find((row) =>
          isRowInVerticalDirection(row, anchor, "down", sameRowTolerance),
        )
      : rows.findLast((row) =>
          isRowInVerticalDirection(row, anchor, "up", sameRowTolerance),
        );

  if (!targetRow) {
    return null;
  }

  const sameSection = targetRow.section === anchor.section;
  const targetX = getCardX(anchor, sameSection);
  return findClosestInRowByX(targetRow, targetX, sameSection)?.taskId ?? null;
}

function findClosestByDistance(
  cards: ReadonlyArray<PositionedCard>,
  anchor: PositionedCard,
): string | null {
  const sameSectionCards = cards.filter(
    (card) => card.section === anchor.section,
  );
  const candidates = sameSectionCards.length > 0 ? sameSectionCards : cards;

  let bestCard: PositionedCard | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const card of candidates) {
    const sameSection = card.section === anchor.section;
    const cardX = getCardX(card, sameSection);
    const anchorX = getCardX(anchor, sameSection);
    const cardY = getCardY(card, sameSection);
    const anchorY = getCardY(anchor, sameSection);
    const score = Math.abs(cardY - anchorY) * 2 + Math.abs(cardX - anchorX);

    const prefersRightOnTie =
      score === bestScore &&
      bestCard !== null &&
      cardX >= anchorX &&
      getCardX(bestCard, sameSection) < anchorX;

    if (score < bestScore || prefersRightOnTie) {
      bestScore = score;
      bestCard = card;
    }
  }

  return bestCard?.taskId ?? null;
}

export function getStartingCardId(
  cards: ReadonlyArray<PositionedCard>,
  hoveredTaskId: string | null,
): string | null {
  if (hoveredTaskId && cards.some((card) => card.taskId === hoveredTaskId)) {
    return hoveredTaskId;
  }

  const rows = groupCardsIntoVisualRows(cards);
  const preferredRow =
    rows.find((row) => row.section === "in-flight") ??
    rows.find((row) => row.section === "backlog") ??
    rows[0];
  return preferredRow?.cards[0]?.taskId ?? null;
}

export function findNextCardInDirection(
  cards: ReadonlyArray<PositionedCard>,
  currentTaskId: string,
  direction: ArrowDirection,
): string | null {
  const rows = groupCardsIntoVisualRows(cards);
  const location = findCardLocation(rows, currentTaskId);
  if (!location) {
    return null;
  }

  const { rowIndex, colIndex, row, card } = location;

  if (direction === "right" || direction === "left") {
    const neighbor =
      direction === "right" ? row.cards[colIndex + 1] : row.cards[colIndex - 1];
    if (neighbor) {
      return neighbor.taskId;
    }

    if (isWrappingSection(row.section)) {
      return getAdjacentWrappedEdgeCard(rows, rowIndex, row.section, direction);
    }

    return null;
  }

  const targetRow =
    direction === "down" ? rows[rowIndex + 1] : rows[rowIndex - 1];
  if (!targetRow) {
    return null;
  }

  return findClosestInRowByX(targetRow, card.centerX)?.taskId ?? null;
}

export function findNearestCard(
  cards: ReadonlyArray<PositionedCard>,
  anchor: PositionedCard,
  preferredDirection?: ArrowDirection,
): string | null {
  if (cards.length === 0) {
    return null;
  }

  if (preferredDirection) {
    const rows = groupCardsIntoVisualRows(cards);
    const sameRowTolerance = getRowTolerance(anchor);
    const directionalMatch =
      preferredDirection === "left" || preferredDirection === "right"
        ? findNearestHorizontal(
            rows,
            anchor,
            preferredDirection,
            sameRowTolerance,
          )
        : findNearestVertical(
            rows,
            anchor,
            preferredDirection,
            sameRowTolerance,
          );

    if (directionalMatch) {
      return directionalMatch;
    }
  }

  return findClosestByDistance(cards, anchor);
}

export function collectRenderedTaskCards(
  root: ParentNode = document,
): Array<PositionedCard> {
  const gridRoot = root.querySelector<HTMLElement>('[data-grid-root="true"]');
  const rootRect = gridRoot?.getBoundingClientRect() ?? null;
  const originLeft = rootRect ? rootRect.left : -window.scrollX;
  const originTop = rootRect ? rootRect.top : -window.scrollY;

  const inFlightScroller = root.querySelector<HTMLElement>(
    '[data-grid-scroll-container="in-flight"]',
  );
  const inFlightScrollerRect =
    inFlightScroller?.getBoundingClientRect() ?? null;
  const inFlightScrollLeft = inFlightScroller?.scrollLeft ?? 0;

  const doneScroller = root.querySelector<HTMLElement>(
    '[data-grid-scroll-container="done"]',
  );
  const doneScrollerRect = doneScroller?.getBoundingClientRect() ?? null;
  const doneScrollTop = doneScroller?.scrollTop ?? 0;

  const buttons = root.querySelectorAll<HTMLButtonElement>(
    'button[data-task-id][data-grid-section]:not([aria-disabled="true"])',
  );

  const positioned: Array<PositionedCard> = [];

  for (const button of buttons) {
    const taskId = button.dataset.taskId;
    const section = button.dataset.gridSection;
    if (!taskId || !isGridSection(section)) {
      continue;
    }

    const rect = button.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      continue;
    }

    const left = rect.left - originLeft;
    const right = rect.right - originLeft;
    const top = rect.top - originTop;
    const bottom = rect.bottom - originTop;
    const centerX = left + rect.width / 2;
    const centerY = top + rect.height / 2;
    const contentX =
      section === "in-flight" && inFlightScrollerRect
        ? rect.left -
          inFlightScrollerRect.left +
          inFlightScrollLeft +
          rect.width / 2
        : centerX;
    const contentY =
      section === "done" && doneScrollerRect
        ? rect.top - doneScrollerRect.top + doneScrollTop + rect.height / 2
        : centerY;

    positioned.push({
      taskId,
      section,
      left,
      right,
      top,
      bottom,
      centerX,
      centerY,
      contentX,
      contentY,
    });
  }

  return positioned;
}
