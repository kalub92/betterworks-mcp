#!/usr/bin/env node
/**
 * BetterWorks MCP Server
 *
 * Exposes all major BetterWorks API endpoints as MCP tools.
 * Set BETTERWORKS_API_TOKEN environment variable before starting.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { BetterWorksClient } from "./client.js";

const apiToken = process.env.BETTERWORKS_API_TOKEN;
if (!apiToken) {
  console.error("Error: BETTERWORKS_API_TOKEN environment variable is required");
  process.exit(1);
}

const client = new BetterWorksClient({ apiToken });

const server = new Server(
  { name: "betterworks-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// ─── Tool Definitions ────────────────────────────────────────────────────────

const TOOLS = [
  // Calibration
  {
    name: "list_calibration_cycle_templates",
    description: "Get a paginated list of calibration cycle templates.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "number", description: "Page number (defaults to 1)" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_calibration_cycle_template",
    description: "Get a single calibration cycle template by UUID.",
    inputSchema: {
      type: "object",
      required: ["cycle_template_id"],
      properties: {
        cycle_template_id: { type: "string", description: "Calibration cycle template UUID" },
      },
    },
  },
  {
    name: "list_calibration_cycles",
    description: "Get a paginated list of calibration cycles.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "number", description: "Page number (defaults to 1)" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_calibration_cycle",
    description: "Get a single calibration cycle by UUID.",
    inputSchema: {
      type: "object",
      required: ["cycle_id"],
      properties: {
        cycle_id: { type: "string", description: "Calibration cycle UUID" },
      },
    },
  },
  {
    name: "list_calibration_talent_records",
    description: "Get a paginated list of calibration talent records for a specific cycle.",
    inputSchema: {
      type: "object",
      required: ["cycle_id"],
      properties: {
        cycle_id: { type: "string", description: "Calibration cycle UUID (required)" },
        page: { type: "number", description: "Page number (defaults to 1)" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_calibration_talent_record",
    description: "Get a single calibration talent record by UUID.",
    inputSchema: {
      type: "object",
      required: ["talent_record_id"],
      properties: {
        talent_record_id: { type: "string", description: "Talent record UUID" },
      },
    },
  },

  // Conversations
  {
    name: "list_conversations",
    description: "Get a paginated list of conversations (super admin only).",
    inputSchema: {
      type: "object",
      properties: {
        employee_id: { type: "number", description: "Filter by employee ID" },
        manager_id: { type: "string", description: "Filter by manager ID" },
        delta_start: { type: "string", description: "Modified on or after this date (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before this date (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "list_conversation_templates",
    description: "Get a paginated list of conversation templates (admin+ only).",
    inputSchema: {
      type: "object",
      properties: {
        enabled: { type: "boolean", description: "Filter by enabled status" },
        type: { type: "string", description: "Filter by template type" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_conversation_template",
    description: "Get a single conversation template by ID.",
    inputSchema: {
      type: "object",
      required: ["template_id"],
      properties: {
        template_id: { type: "number", description: "Conversation template ID" },
      },
    },
  },

  // Departments
  {
    name: "list_departments",
    description: "Get a paginated list of departments.",
    inputSchema: {
      type: "object",
      properties: {
        include_deactivated: { type: "boolean", description: "Include deactivated departments" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "create_department",
    description: "Create a new department (super admin only).",
    inputSchema: {
      type: "object",
      required: ["name"],
      properties: {
        name: { type: "string", description: "Department name" },
        parent_id: { type: "number", description: "Parent department ID" },
      },
    },
  },
  {
    name: "update_department",
    description: "Update an existing department (super admin only).",
    inputSchema: {
      type: "object",
      required: ["department_id", "name"],
      properties: {
        department_id: { type: "number", description: "Department ID" },
        name: { type: "string", description: "New department name" },
        parent_id: { type: "number", description: "Parent department ID" },
      },
    },
  },
  {
    name: "deactivate_department",
    description: "Deactivate a department (super admin only).",
    inputSchema: {
      type: "object",
      required: ["department_id"],
      properties: {
        department_id: { type: "number", description: "Department ID to deactivate" },
      },
    },
  },
  {
    name: "reactivate_department",
    description: "Reactivate a previously deactivated department (super admin only).",
    inputSchema: {
      type: "object",
      required: ["department_id"],
      properties: {
        department_id: { type: "number", description: "Department ID to reactivate" },
      },
    },
  },
  {
    name: "bulk_edit_departments",
    description: "Create or update multiple departments in a single request (super admin only).",
    inputSchema: {
      type: "object",
      required: ["departments"],
      properties: {
        departments: {
          type: "array",
          description: "Array of department objects",
          items: {
            type: "object",
            required: ["name"],
            properties: {
              id: { type: "number", description: "Existing department ID (omit to create new)" },
              name: { type: "string", description: "Department name" },
              parent_id: { type: "number", description: "Parent department ID" },
            },
          },
        },
      },
    },
  },

  // Feedback
  {
    name: "list_feedback",
    description: "Get a paginated list of feedback items.",
    inputSchema: {
      type: "object",
      properties: {
        cycle_id: { type: "string", description: "Feedback cycle ID" },
        for_user_id: { type: "string", description: "User ID of feedback recipient" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "list_feedback_requests",
    description: "Get a paginated list of feedback requests.",
    inputSchema: {
      type: "object",
      properties: {
        cycle: { type: "string", description: "Feedback cycle ID" },
        for_user: { type: "string", description: "Feedback recipient ID" },
        from_user: { type: "string", description: "Feedback provider ID" },
        declined: { type: "boolean", description: "Filter declined requests" },
        is_adhoc: { type: "boolean", description: "Filter anytime feedback requests" },
        is_open: { type: "boolean", description: "Filter non-expired requests" },
        questions: { type: "boolean", description: "Include questions in response" },
        show_all: { type: "boolean", description: "Include not-started requests" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "list_feedback_templates",
    description: "Get a paginated list of feedback templates.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_feedback_template",
    description: "Get a single feedback template by ID.",
    inputSchema: {
      type: "object",
      required: ["template_id"],
      properties: {
        template_id: { type: "string", description: "Feedback template ID" },
      },
    },
  },
  {
    name: "list_feedback_template_employees",
    description: "Get employees associated with a feedback template.",
    inputSchema: {
      type: "object",
      required: ["template_id"],
      properties: {
        template_id: { type: "number", description: "Feedback template ID" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "list_feedback_template_providers",
    description: "Get providers associated with a feedback template.",
    inputSchema: {
      type: "object",
      required: ["template_id"],
      properties: {
        template_id: { type: "number", description: "Feedback template ID" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },

  // Goals
  {
    name: "create_goal",
    description: "Create a new goal.",
    inputSchema: {
      type: "object",
      required: ["name", "start", "end", "owner", "visibility", "creation_source", "type"],
      properties: {
        name: { type: "string", description: "Goal name" },
        start: { type: "string", description: "Start date (YYYY-MM-DD)" },
        end: { type: "string", description: "End date (YYYY-MM-DD)" },
        owner: {
          type: "object",
          description: "Owner object with id and type",
          properties: {
            id: { description: "Owner ID" },
            type: { type: "string", description: "Owner type (e.g. 'user')" },
          },
        },
        visibility: { type: "string", description: "public or private" },
        creation_source: {
          type: "string",
          description: "How goal was created: 'manual', 'api', etc.",
        },
        type: { type: "string", description: "Goal type" },
        attribute_scope: { type: "string" },
        attribute_type: { type: "string" },
        parent: { type: "string", description: "Parent goal ID" },
        description: { type: "string", description: "Goal description" },
        categories: { type: "array", description: "Goal categories" },
        key_results: { type: "array", description: "Key results / milestones" },
        auto_target: { type: "boolean" },
        initial: { type: "number", description: "Initial value" },
        target: { type: "number", description: "Target value" },
        unit: { type: "string", description: "Unit of measurement" },
        lower_limit: { type: "number" },
        lower_mid: { type: "number" },
        upper_limit: { type: "number" },
        upper_mid: { type: "number" },
      },
    },
  },
  {
    name: "get_goal",
    description: "Get a single goal by ID.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal ID" },
      },
    },
  },
  {
    name: "update_goal",
    description: "Update an existing goal.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal ID to update" },
        name: { type: "string" },
        start: { type: "string", description: "Start date (YYYY-MM-DD)" },
        end: { type: "string", description: "End date (YYYY-MM-DD)" },
        attribute_scope: { type: "string" },
        attribute_type: { type: "string" },
        parent: { type: "string", description: "Parent goal ID" },
        description: { type: "string" },
        owner: { type: "object" },
        visibility: { type: "string", description: "public or private" },
        key_results: { type: "array" },
        auto_target: { type: "boolean" },
        initial: { type: "number" },
        target: { type: "number" },
        unit: { type: "string" },
        lower_limit: { type: "number" },
        lower_mid: { type: "number" },
        upper_limit: { type: "number" },
        upper_mid: { type: "number" },
      },
    },
  },
  {
    name: "delete_goal",
    description: "Delete a goal by ID.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal ID to delete" },
      },
    },
  },
  {
    name: "list_goal_assessments",
    description: "Get assessments for a specific goal.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal ID" },
      },
    },
  },
  {
    name: "goal_checkin",
    description: "Update milestone progress via a check-in for a goal.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal or milestone ID" },
        done: { type: "boolean", description: "New completion state (binary milestone)" },
        value: { type: "number", description: "New current progress (metric milestone)" },
        target: { type: "number", description: "New target value (metric milestone only)" },
      },
    },
  },
  {
    name: "list_goal_comments",
    description: "Get comments for a specific goal.",
    inputSchema: {
      type: "object",
      required: ["goal_id"],
      properties: {
        goal_id: { type: "string", description: "Goal ID" },
      },
    },
  },
  {
    name: "search_goal_categories",
    description: "Search for goal categories by name.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string", description: "Query string to match category name" },
      },
    },
  },
  {
    name: "filter_goals",
    description:
      "Get a filtered list of goals using 20+ filter parameters.",
    inputSchema: {
      type: "object",
      properties: {
        aligned_to_goal: { type: "string", description: "Filter goals aligned to this goal ID" },
        aligned_to_owner: { type: "string", description: "Filter goals aligned to this owner ID" },
        assessment: { type: "string", description: "Filter by assessment status" },
        category: { type: "string", description: "Filter by category ID" },
        date_range: { type: "string", description: "Active during date range" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        following: { type: "string", description: "Filter followed goals (yes/no)" },
        group: { type: "string", description: "Filter by group/department ID" },
        integration: { type: "string", description: "Filter by integration type" },
        owner: { type: "string", description: "Filter by owner user ID" },
        page: { type: "number", description: "Page number" },
        permission: { type: "string", description: "can_edit or can_only_view" },
        reports_to: { type: "string", description: "Filter goals of reports to this manager ID" },
        risk: { type: "string", description: "Filter by risk status" },
        size: { type: "number", description: "Items per page" },
        team_only: { type: "string", description: "Filter team goals (yes/no)" },
        top_company_goal: { type: "string", description: "Filter top company goals (yes/no)" },
        unit: { type: "string", description: "Filter goals with units" },
        updated_since: { type: "string", description: "Filter updated since date" },
        viewed_by_owner_date: { type: "string", description: "Filter by owner view date" },
        visibility: { type: "string", description: "public or private" },
      },
    },
  },
  {
    name: "search_goals",
    description: "Search for goals by name.",
    inputSchema: {
      type: "object",
      required: ["q"],
      properties: {
        q: { type: "string", description: "Search query (goal name)" },
        current: { type: "boolean", description: "Only currently active goals" },
        current_stale: {
          type: "boolean",
          description: "Current or expired within 7 days",
        },
        future: { type: "boolean", description: "Goals not yet started" },
        goal_type: { type: "string", description: "Filter by goal type" },
        not_due: { type: "boolean", description: "Goals that have not yet ended" },
        visibility: { type: "string", description: "public or private" },
      },
    },
  },

  // Groups
  {
    name: "list_admin_groups",
    description: "Get a paginated list of admin groups.",
    inputSchema: {
      type: "object",
      properties: {
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_admin_group",
    description: "Get a single admin group by ID.",
    inputSchema: {
      type: "object",
      required: ["admin_group_id"],
      properties: {
        admin_group_id: { type: "number", description: "Admin group ID" },
      },
    },
  },

  // Hashtags
  {
    name: "list_hashtags",
    description: "Get a paginated list of hashtags.",
    inputSchema: {
      type: "object",
      properties: {
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },

  // Integrations
  {
    name: "get_milestone_integration",
    description: "Get milestone integration details by integration UUID.",
    inputSchema: {
      type: "object",
      required: ["integration_id"],
      properties: {
        integration_id: { type: "string", description: "Integration UUID" },
      },
    },
  },

  // Recognitions
  {
    name: "list_recognitions",
    description: "Get a paginated list of recognitions.",
    inputSchema: {
      type: "object",
      properties: {
        for_user_id: { type: "number", description: "Filter by user ID" },
        for_group_id: { type: "number", description: "Filter by group ID" },
        hashtag: { type: "string", description: "Filter by hashtag" },
        start_date: { type: "string", description: "Start date (YYYY-MM-DD)" },
        end_date: { type: "string", description: "End date (YYYY-MM-DD)" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },

  // Report Runs
  {
    name: "list_report_runs",
    description: "Get a paginated list of report runs.",
    inputSchema: {
      type: "object",
      properties: {
        created: { type: "string", description: "Filter by creation date" },
        report: { type: "string", description: "Filter by report name" },
        template: { type: "string", description: "Filter by template ID" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "create_report_run",
    description: "Create a new report run.",
    inputSchema: {
      type: "object",
      required: ["report", "parameters"],
      properties: {
        report: { type: "string", description: "Report name/type" },
        parameters: {
          type: "object",
          description: "Report-specific parameters",
        },
      },
    },
  },
  {
    name: "get_report_run",
    description: "Get a single report run by ID.",
    inputSchema: {
      type: "object",
      required: ["report_run_id"],
      properties: {
        report_run_id: { type: "number", description: "Report run ID" },
      },
    },
  },

  // Teams
  {
    name: "list_teams",
    description: "Get a paginated list of teams.",
    inputSchema: {
      type: "object",
      properties: {
        type: { type: "string", description: "Filter by team type" },
        include_deactivated: { type: "boolean", description: "Include deactivated teams" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_team",
    description: "Get a single team by ID.",
    inputSchema: {
      type: "object",
      required: ["team_id"],
      properties: {
        team_id: { type: "number", description: "Team ID" },
      },
    },
  },

  // Users
  {
    name: "list_users",
    description: "Get a paginated list of users.",
    inputSchema: {
      type: "object",
      properties: {
        deactivated: {
          type: "number",
          description: "0 for active users, 1 for deactivated users",
        },
        department: { type: "string", description: "Filter by department name" },
        employee_id: { type: "string", description: "Filter by employee ID" },
        locale: { type: "string", description: "Filter by locale" },
        manager_id: { type: "number", description: "Filter by manager ID" },
        delta_start: { type: "string", description: "Modified on or after (YYYY-MM-DD)" },
        delta_end: { type: "string", description: "Modified on or before (YYYY-MM-DD)" },
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "get_user",
    description: "Get a single user by ID.",
    inputSchema: {
      type: "object",
      required: ["user_id"],
      properties: {
        user_id: { type: "string", description: "User ID" },
      },
    },
  },
  {
    name: "bulk_edit_users",
    description: "Create or update multiple users in a single request.",
    inputSchema: {
      type: "object",
      required: ["users"],
      properties: {
        users: {
          type: "array",
          description: "Array of user objects",
          items: {
            type: "object",
            required: ["email", "first_name", "last_name"],
            properties: {
              email: { type: "string", description: "User email address" },
              first_name: { type: "string", description: "First name" },
              last_name: { type: "string", description: "Last name" },
              employee_id: { type: "string", description: "Employee ID (strongly recommended)" },
              department_name: { type: "string", description: "Department name" },
              title: { type: "string", description: "Job title" },
              manager_id: { type: "string", description: "Manager's employee_id" },
              manager_email: { type: "string", description: "Manager's email" },
            },
          },
        },
        dry_run: {
          type: "boolean",
          description: "Validate only, do not actually create/update",
        },
      },
    },
  },
  {
    name: "bulk_clear_employee_ids",
    description: "Clear the employee_id field for multiple users.",
    inputSchema: {
      type: "object",
      required: ["users"],
      properties: {
        users: {
          type: "array",
          description: "Array of user objects with id",
          items: {
            type: "object",
            required: ["id"],
            properties: {
              id: { description: "User ID" },
            },
          },
        },
      },
    },
  },
  {
    name: "list_admins",
    description: "Get a list of admin users and their roles.",
    inputSchema: {
      type: "object",
      properties: {
        page: { type: "number", description: "Page number" },
        size: { type: "number", description: "Items per page" },
      },
    },
  },
  {
    name: "update_user_roles",
    description: "Update roles for one or more users.",
    inputSchema: {
      type: "object",
      required: ["roles"],
      properties: {
        roles: {
          type: "array",
          description: "List of role assignments",
          items: {
            type: "object",
            properties: {
              user_id: { description: "User ID" },
              role: { type: "string", description: "Role name to assign" },
            },
          },
        },
      },
    },
  },
  {
    name: "search_users",
    description: "Search for users by name or email.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string", description: "Query string matching name or email" },
        deactivated: { type: "boolean", description: "Search deactivated users" },
        manager_id: { type: "number", description: "Filter by manager ID" },
        can_view_goal_id: {
          type: "number",
          description: "Append can_view for goal permission check",
        },
      },
    },
  },
] as const;

// ─── Tool Handler ────────────────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const a = (args ?? {}) as Record<string, unknown>;

  try {
    let result: unknown;

    switch (name) {
      // Calibration
      case "list_calibration_cycle_templates":
        result = await client.listCalibrationCycleTemplates({
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_calibration_cycle_template":
        result = await client.getCalibrationCycleTemplate(a.cycle_template_id as string);
        break;
      case "list_calibration_cycles":
        result = await client.listCalibrationCycles({
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_calibration_cycle":
        result = await client.getCalibrationCycle(a.cycle_id as string);
        break;
      case "list_calibration_talent_records":
        result = await client.listCalibrationTalentRecords({
          cycle_id: a.cycle_id as string,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_calibration_talent_record":
        result = await client.getCalibrationTalentRecord(a.talent_record_id as string);
        break;

      // Conversations
      case "list_conversations":
        result = await client.listConversations({
          employee_id: a.employee_id as number | undefined,
          manager_id: a.manager_id as string | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "list_conversation_templates":
        result = await client.listConversationTemplates({
          enabled: a.enabled as boolean | undefined,
          type: a.type as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_conversation_template":
        result = await client.getConversationTemplate(a.template_id as number);
        break;

      // Departments
      case "list_departments":
        result = await client.listDepartments({
          include_deactivated: a.include_deactivated as boolean | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "create_department":
        result = await client.createDepartment({
          name: a.name as string,
          parent_id: a.parent_id as number | undefined,
        });
        break;
      case "update_department":
        result = await client.updateDepartment(a.department_id as number, {
          name: a.name as string,
          parent_id: a.parent_id as number | undefined,
        });
        break;
      case "deactivate_department":
        result = await client.deactivateDepartment(a.department_id as number);
        break;
      case "reactivate_department":
        result = await client.reactivateDepartment(a.department_id as number);
        break;
      case "bulk_edit_departments":
        result = await client.bulkEditDepartments({
          departments: a.departments as Array<{ name: string; parent_id?: number; id?: number }>,
        });
        break;

      // Feedback
      case "list_feedback":
        result = await client.listFeedback({
          cycle_id: a.cycle_id as string | undefined,
          for_user_id: a.for_user_id as string | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "list_feedback_requests":
        result = await client.listFeedbackRequests({
          cycle: a.cycle as string | undefined,
          for_user: a.for_user as string | undefined,
          from_user: a.from_user as string | undefined,
          declined: a.declined as boolean | undefined,
          is_adhoc: a.is_adhoc as boolean | undefined,
          is_open: a.is_open as boolean | undefined,
          questions: a.questions as boolean | undefined,
          show_all: a.show_all as boolean | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "list_feedback_templates":
        result = await client.listFeedbackTemplates({
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_feedback_template":
        result = await client.getFeedbackTemplate(a.template_id as string);
        break;
      case "list_feedback_template_employees":
        result = await client.listFeedbackTemplateEmployees(a.template_id as number, {
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "list_feedback_template_providers":
        result = await client.listFeedbackTemplateProviders(a.template_id as number, {
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;

      // Goals
      case "create_goal":
        result = await client.createGoal({
          name: a.name as string,
          start: a.start as string,
          end: a.end as string,
          owner: a.owner as { id: string | number; type: string },
          visibility: a.visibility as string,
          creation_source: a.creation_source as string,
          type: a.type as string,
          attribute_scope: a.attribute_scope as string | undefined,
          attribute_type: a.attribute_type as string | undefined,
          parent: a.parent as string | undefined,
          description: a.description as string | undefined,
          categories: a.categories as unknown[] | undefined,
          key_results: a.key_results as unknown[] | undefined,
          auto_target: a.auto_target as boolean | undefined,
          initial: a.initial as number | undefined,
          target: a.target as number | undefined,
          unit: a.unit as string | undefined,
          lower_limit: a.lower_limit as number | undefined,
          lower_mid: a.lower_mid as number | undefined,
          upper_limit: a.upper_limit as number | undefined,
          upper_mid: a.upper_mid as number | undefined,
        });
        break;
      case "get_goal":
        result = await client.getGoal(a.goal_id as string);
        break;
      case "update_goal":
        result = await client.updateGoal(a.goal_id as string, {
          name: a.name as string | undefined,
          start: a.start as string | undefined,
          end: a.end as string | undefined,
          attribute_scope: a.attribute_scope as string | undefined,
          attribute_type: a.attribute_type as string | undefined,
          parent: a.parent as string | undefined,
          description: a.description as string | undefined,
          owner: a.owner as { id: string | number; type: string } | undefined,
          visibility: a.visibility as string | undefined,
          key_results: a.key_results as unknown[] | undefined,
          auto_target: a.auto_target as boolean | undefined,
          initial: a.initial as number | undefined,
          target: a.target as number | undefined,
          unit: a.unit as string | undefined,
          lower_limit: a.lower_limit as number | undefined,
          lower_mid: a.lower_mid as number | undefined,
          upper_limit: a.upper_limit as number | undefined,
          upper_mid: a.upper_mid as number | undefined,
        });
        break;
      case "delete_goal":
        result = await client.deleteGoal(a.goal_id as string);
        break;
      case "list_goal_assessments":
        result = await client.listGoalAssessments(a.goal_id as string);
        break;
      case "goal_checkin":
        result = await client.goalCheckin(a.goal_id as string, {
          done: a.done as boolean | undefined,
          value: a.value as number | undefined,
          target: a.target as number | undefined,
        });
        break;
      case "list_goal_comments":
        result = await client.listGoalComments(a.goal_id as string);
        break;
      case "search_goal_categories":
        result = await client.searchGoalCategories({ q: a.q as string | undefined });
        break;
      case "filter_goals":
        result = await client.filterGoals({
          aligned_to_goal: a.aligned_to_goal as string | undefined,
          aligned_to_owner: a.aligned_to_owner as string | undefined,
          assessment: a.assessment as string | undefined,
          category: a.category as string | undefined,
          date_range: a.date_range as string | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          following: a.following as string | undefined,
          group: a.group as string | undefined,
          integration: a.integration as string | undefined,
          owner: a.owner as string | undefined,
          page: a.page as number | undefined,
          permission: a.permission as string | undefined,
          reports_to: a.reports_to as string | undefined,
          risk: a.risk as string | undefined,
          size: a.size as number | undefined,
          team_only: a.team_only as string | undefined,
          top_company_goal: a.top_company_goal as string | undefined,
          unit: a.unit as string | undefined,
          updated_since: a.updated_since as string | undefined,
          viewed_by_owner_date: a.viewed_by_owner_date as string | undefined,
          visibility: a.visibility as string | undefined,
        });
        break;
      case "search_goals":
        result = await client.searchGoals({
          q: a.q as string,
          current: a.current as boolean | undefined,
          current_stale: a.current_stale as boolean | undefined,
          future: a.future as boolean | undefined,
          goal_type: a.goal_type as string | undefined,
          not_due: a.not_due as boolean | undefined,
          visibility: a.visibility as string | undefined,
        });
        break;

      // Groups
      case "list_admin_groups":
        result = await client.listAdminGroups({
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_admin_group":
        result = await client.getAdminGroup(a.admin_group_id as number);
        break;

      // Hashtags
      case "list_hashtags":
        result = await client.listHashtags({
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;

      // Integrations
      case "get_milestone_integration":
        result = await client.getMilestoneIntegration(a.integration_id as string);
        break;

      // Recognitions
      case "list_recognitions":
        result = await client.listRecognitions({
          for_user_id: a.for_user_id as number | undefined,
          for_group_id: a.for_group_id as number | undefined,
          hashtag: a.hashtag as string | undefined,
          start_date: a.start_date as string | undefined,
          end_date: a.end_date as string | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;

      // Report Runs
      case "list_report_runs":
        result = await client.listReportRuns({
          created: a.created as string | undefined,
          report: a.report as string | undefined,
          template: a.template as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "create_report_run":
        result = await client.createReportRun({
          report: a.report as string,
          parameters: a.parameters as Record<string, unknown>,
        });
        break;
      case "get_report_run":
        result = await client.getReportRun(a.report_run_id as number);
        break;

      // Teams
      case "list_teams":
        result = await client.listTeams({
          type: a.type as string | undefined,
          include_deactivated: a.include_deactivated as boolean | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_team":
        result = await client.getTeam(a.team_id as number);
        break;

      // Users
      case "list_users":
        result = await client.listUsers({
          deactivated: a.deactivated as number | undefined,
          department: a.department as string | undefined,
          employee_id: a.employee_id as string | undefined,
          locale: a.locale as string | undefined,
          manager_id: a.manager_id as number | undefined,
          delta_start: a.delta_start as string | undefined,
          delta_end: a.delta_end as string | undefined,
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "get_user":
        result = await client.getUser(a.user_id as string);
        break;
      case "bulk_edit_users":
        result = await client.bulkEditUsers({
          users: a.users as Array<{
            email: string;
            first_name: string;
            last_name: string;
            employee_id?: string;
            department_name?: string;
            title?: string;
            manager_id?: string;
            manager_email?: string;
          }>,
          dry_run: a.dry_run as boolean | undefined,
        });
        break;
      case "bulk_clear_employee_ids":
        result = await client.bulkClearEmployeeIds({
          users: a.users as Array<{ id: string | number }>,
        });
        break;
      case "list_admins":
        result = await client.listAdmins({
          page: a.page as number | undefined,
          size: a.size as number | undefined,
        });
        break;
      case "update_user_roles":
        result = await client.updateUserRoles({
          roles: a.roles as Array<{ user_id: string | number; role: string }>,
        });
        break;
      case "search_users":
        result = await client.searchUsers({
          q: a.q as string | undefined,
          deactivated: a.deactivated as boolean | undefined,
          manager_id: a.manager_id as number | undefined,
          can_view_goal_id: a.can_view_goal_id as number | undefined,
        });
        break;

      default:
        return {
          content: [{ type: "text", text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text", text: `Error: ${message}` }],
      isError: true,
    };
  }
});

// ─── Start ───────────────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
await server.connect(transport);
