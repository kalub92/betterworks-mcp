/**
 * BetterWorks API client
 */

export interface BetterWorksConfig {
  apiToken: string;
  baseUrl?: string;
}

export class BetterWorksClient {
  private apiToken: string;
  private baseUrl: string;

  constructor(config: BetterWorksConfig) {
    this.apiToken = config.apiToken;
    this.baseUrl = config.baseUrl ?? "https://app.betterworks.com";
  }

  private async request<T>(
    method: string,
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
    body?: unknown
  ): Promise<T> {
    const url = new URL(this.baseUrl + path);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const headers: Record<string, string> = {
      Authorization: `Token ${this.apiToken}`,
      "Content-Type": "application/json",
    };

    const options: RequestInit = {
      method,
      headers,
    };

    if (body !== undefined) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url.toString(), options);

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(
        `BetterWorks API error ${response.status}: ${errorText}`
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ─── Calibration ────────────────────────────────────────────────────────────

  listCalibrationCycleTemplates(params?: { page?: number; size?: number }) {
    return this.request("GET", "/api/v1/calibration/cycle-templates/", params);
  }

  getCalibrationCycleTemplate(cycleTemplateId: string) {
    return this.request(
      "GET",
      `/api/v1/calibration/cycle-templates/${cycleTemplateId}/`
    );
  }

  listCalibrationCycles(params?: { page?: number; size?: number }) {
    return this.request("GET", "/api/v1/calibration/cycles/", params);
  }

  getCalibrationCycle(cycleId: string) {
    return this.request("GET", `/api/v1/calibration/cycles/${cycleId}/`);
  }

  listCalibrationTalentRecords(params: {
    cycle_id: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/calibration/talent-records/", params);
  }

  getCalibrationTalentRecord(talentRecordId: string) {
    return this.request(
      "GET",
      `/api/v1/calibration/talent-records/${talentRecordId}/`
    );
  }

  // ─── Conversations ───────────────────────────────────────────────────────────

  listConversations(params?: {
    delta_start?: string;
    delta_end?: string;
    employee_id?: number;
    manager_id?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/conversations/", params);
  }

  listConversationTemplates(params?: {
    enabled?: boolean;
    type?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/conversations/templates/", params);
  }

  getConversationTemplate(templateId: number) {
    return this.request(
      "GET",
      `/api/v1/conversations/templates/${templateId}/`
    );
  }

  // ─── Departments ─────────────────────────────────────────────────────────────

  listDepartments(params?: {
    include_deactivated?: boolean;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/departments/", params);
  }

  createDepartment(body: { name: string; parent_id?: number }) {
    return this.request("POST", "/api/v1/departments/", undefined, body);
  }

  updateDepartment(
    departmentId: number,
    body: { name: string; parent_id?: number }
  ) {
    return this.request(
      "PUT",
      `/api/v1/departments/${departmentId}/`,
      undefined,
      body
    );
  }

  deactivateDepartment(departmentId: number) {
    return this.request(
      "POST",
      `/api/v1/departments/${departmentId}/deactivate/`
    );
  }

  reactivateDepartment(departmentId: number) {
    return this.request(
      "POST",
      `/api/v1/departments/${departmentId}/reactivate/`
    );
  }

  bulkEditDepartments(body: {
    departments: Array<{ name: string; parent_id?: number; id?: number }>;
  }) {
    return this.request("POST", "/api/v1/departments/bulk/", undefined, body);
  }

  // ─── Feedback ────────────────────────────────────────────────────────────────

  listFeedback(params?: {
    cycle_id?: string;
    for_user_id?: string;
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/feedback/", params);
  }

  listFeedbackRequests(params?: {
    cycle?: string;
    for_user?: string;
    from_user?: string;
    declined?: boolean;
    is_adhoc?: boolean;
    is_open?: boolean;
    questions?: boolean;
    show_all?: boolean;
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/feedback/requests/", params);
  }

  listFeedbackTemplates(params?: { page?: number; size?: number }) {
    return this.request("GET", "/api/v1/feedback/templates/", params);
  }

  getFeedbackTemplate(templateId: string) {
    return this.request("GET", `/api/v1/feedback/templates/${templateId}/`);
  }

  listFeedbackTemplateEmployees(
    templateId: number,
    params?: { page?: number; size?: number }
  ) {
    return this.request(
      "GET",
      `/api/v1/feedback/templates/${templateId}/employees`,
      params
    );
  }

  listFeedbackTemplateProviders(
    templateId: number,
    params?: { page?: number; size?: number }
  ) {
    return this.request(
      "GET",
      `/api/v1/feedback/templates/${templateId}/providers`,
      params
    );
  }

  // ─── Goals ───────────────────────────────────────────────────────────────────

  createGoal(body: {
    name: string;
    start: string;
    end: string;
    owner: { id: string | number; type: string };
    visibility: string;
    creation_source: string;
    type: string;
    attribute_scope?: string;
    attribute_type?: string;
    parent?: string;
    description?: string;
    categories?: unknown[];
    key_results?: unknown[];
    auto_target?: boolean;
    initial?: number;
    target?: number;
    unit?: string;
    lower_limit?: number;
    lower_mid?: number;
    upper_limit?: number;
    upper_mid?: number;
  }) {
    return this.request("POST", "/api/v1/goals/", undefined, body);
  }

  getGoal(goalId: string) {
    return this.request("GET", `/api/v1/goals/${goalId}/`);
  }

  updateGoal(
    goalId: string,
    body: {
      name?: string;
      start?: string;
      end?: string;
      attribute_scope?: string;
      attribute_type?: string;
      parent?: string;
      description?: string;
      owner?: { id: string | number; type: string };
      visibility?: string;
      key_results?: unknown[];
      auto_target?: boolean;
      initial?: number;
      target?: number;
      unit?: string;
      lower_limit?: number;
      lower_mid?: number;
      upper_limit?: number;
      upper_mid?: number;
    }
  ) {
    return this.request("PUT", `/api/v1/goals/${goalId}/`, undefined, body);
  }

  deleteGoal(goalId: string) {
    return this.request("DELETE", `/api/v1/goals/${goalId}/`);
  }

  listGoalAssessments(goalId: string) {
    return this.request("GET", `/api/v1/goals/${goalId}/assessments/`);
  }

  goalCheckin(
    goalId: string,
    body: { done?: boolean; value?: number; target?: number }
  ) {
    return this.request("POST", `/api/v1/goals/${goalId}/checkin/`, undefined, body);
  }

  listGoalComments(goalId: string) {
    return this.request("GET", `/api/v1/goals/${goalId}/comments/`);
  }

  searchGoalCategories(params?: { q?: string }) {
    return this.request("GET", "/api/v1/goals/categories/search/", params);
  }

  filterGoals(params?: {
    aligned_to_goal?: string;
    aligned_to_owner?: string;
    assessment?: string;
    category?: string;
    date_range?: string;
    delta_start?: string;
    delta_end?: string;
    following?: string;
    group?: string;
    integration?: string;
    owner?: string;
    page?: number;
    permission?: string;
    reports_to?: string;
    risk?: string;
    size?: number;
    team_only?: string;
    top_company_goal?: string;
    unit?: string;
    updated_since?: string;
    viewed_by_owner_date?: string;
    visibility?: string;
  }) {
    return this.request("GET", "/api/v1/goals/filter/", params);
  }

  searchGoals(params: {
    q: string;
    current?: boolean;
    current_stale?: boolean;
    future?: boolean;
    goal_type?: string;
    not_due?: boolean;
    visibility?: string;
  }) {
    return this.request("GET", "/api/v1/goals/search/", params);
  }

  // ─── Groups ──────────────────────────────────────────────────────────────────

  listAdminGroups(params?: {
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/groups/", params);
  }

  getAdminGroup(adminGroupId: number) {
    return this.request("GET", `/api/v1/groups/${adminGroupId}/`);
  }

  // ─── Hashtags ────────────────────────────────────────────────────────────────

  listHashtags(params?: {
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/hashtags/", params);
  }

  // ─── Integrations ────────────────────────────────────────────────────────────

  getMilestoneIntegration(integrationId: string) {
    return this.request("GET", `/api/v1/integrations/${integrationId}/`);
  }

  // ─── Recognitions ────────────────────────────────────────────────────────────

  listRecognitions(params?: {
    for_user_id?: number;
    for_group_id?: number;
    hashtag?: string;
    start_date?: string;
    end_date?: string;
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/recognitions/", params);
  }

  // ─── Report Runs ─────────────────────────────────────────────────────────────

  listReportRuns(params?: {
    created?: string;
    report?: string;
    template?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/report_runs/", params);
  }

  createReportRun(body: { report: string; parameters: Record<string, unknown> }) {
    return this.request("POST", "/api/v1/report_runs/", undefined, body);
  }

  getReportRun(reportRunId: number) {
    return this.request("GET", `/api/v1/report_runs/${reportRunId}/`);
  }

  // ─── Teams ───────────────────────────────────────────────────────────────────

  listTeams(params?: {
    type?: string;
    include_deactivated?: boolean;
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/teams/", params);
  }

  getTeam(teamId: number) {
    return this.request("GET", `/api/v1/teams/${teamId}/`);
  }

  // ─── Users ───────────────────────────────────────────────────────────────────

  listUsers(params?: {
    deactivated?: number;
    department?: string;
    employee_id?: string;
    locale?: string;
    manager_id?: number;
    delta_start?: string;
    delta_end?: string;
    page?: number;
    size?: number;
  }) {
    return this.request("GET", "/api/v1/users/", params);
  }

  getUser(userId: string) {
    return this.request("GET", `/api/v1/users/${userId}/`);
  }

  bulkEditUsers(body: {
    users: Array<{
      email: string;
      first_name: string;
      last_name: string;
      employee_id?: string;
      department_name?: string;
      title?: string;
      manager_id?: string;
      manager_email?: string;
      [key: string]: unknown;
    }>;
    dry_run?: boolean;
  }) {
    return this.request("POST", "/api/v1/users/bulk/", undefined, body);
  }

  bulkClearEmployeeIds(body: { users: Array<{ id: string | number }> }) {
    return this.request(
      "PATCH",
      "/api/v1/users/bulk/employee-ids/clear/",
      undefined,
      body
    );
  }

  listAdmins(params?: { page?: number; size?: number }) {
    return this.request("GET", "/api/v1/users/roles/", params);
  }

  updateUserRoles(body: {
    roles: Array<{ user_id: string | number; role: string }>;
  }) {
    return this.request("PUT", "/api/v1/users/roles/", undefined, body);
  }

  searchUsers(params?: {
    q?: string;
    deactivated?: boolean;
    manager_id?: number;
    can_view_goal_id?: number;
  }) {
    return this.request("GET", "/api/v1/users/search/", params);
  }
}
