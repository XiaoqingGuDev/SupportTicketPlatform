// 与后端 Entities/Ticket.cs 中的枚举数值严格对应（后端未启用 JsonStringEnumConverter，序列化为数字）
export enum TicketStatus {
  Open = 1,
  InProgress = 2,
  Resolved = 3,
  Closed = 4
}

export enum TicketPriority {
  Low = 1,
  Medium = 2,
  High = 3,
  Urgent = 4
}

// 对应后端 TicketDto
export interface TicketDto {
  id: number;
  tenantId: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  dueAt: string | null;
}

// 对应后端 UpdateTicketRequestDto
export interface UpdateTicketRequestDto {
  status: TicketStatus;
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  [TicketStatus.Open]: '新建',
  [TicketStatus.InProgress]: '处理中',
  [TicketStatus.Resolved]: '已解决',
  [TicketStatus.Closed]: '已关闭'
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  [TicketPriority.Low]: '低',
  [TicketPriority.Medium]: '中',
  [TicketPriority.High]: '高',
  [TicketPriority.Urgent]: '紧急'
};

// 仅用于前端 UX（只展示可选的下一状态）；最终以后端 TicketsController.AllowedTransitions 为准
export const ALLOWED_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.Open]: [TicketStatus.InProgress, TicketStatus.Resolved, TicketStatus.Closed],
  [TicketStatus.InProgress]: [TicketStatus.Open, TicketStatus.Resolved, TicketStatus.Closed],
  [TicketStatus.Resolved]: [TicketStatus.InProgress, TicketStatus.Closed],
  [TicketStatus.Closed]: [TicketStatus.Open]
};
