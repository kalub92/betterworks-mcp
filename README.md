# BetterWorks MCP Server

An MCP (Model Context Protocol) server that exposes the full [BetterWorks API](https://app.betterworks.com/openapi/) as tools.

## Setup

```bash
npm install
npm run build
```

## Configuration

Set the `BETTERWORKS_API_TOKEN` environment variable to your BetterWorks API token.

```bash
export BETTERWORKS_API_TOKEN=your_api_token_here
```

## Running

```bash
BETTERWORKS_API_TOKEN=your_token npm start
```

## Claude Desktop / MCP Client Configuration

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "betterworks": {
      "command": "node",
      "args": ["/path/to/betterworks-mcp/dist/index.js"],
      "env": {
        "BETTERWORKS_API_TOKEN": "your_api_token_here"
      }
    }
  }
}
```

## Available Tools

### Calibration
- `list_calibration_cycle_templates` — List calibration cycle templates
- `get_calibration_cycle_template` — Get a cycle template by UUID
- `list_calibration_cycles` — List calibration cycles
- `get_calibration_cycle` — Get a cycle by UUID
- `list_calibration_talent_records` — List talent records for a cycle
- `get_calibration_talent_record` — Get a talent record by UUID

### Conversations
- `list_conversations` — List conversations (super admin)
- `list_conversation_templates` — List conversation templates
- `get_conversation_template` — Get a template by ID

### Departments
- `list_departments` — List departments
- `create_department` — Create a department
- `update_department` — Update a department
- `deactivate_department` — Deactivate a department
- `reactivate_department` — Reactivate a department
- `bulk_edit_departments` — Create or update multiple departments

### Feedback
- `list_feedback` — List feedback items
- `list_feedback_requests` — List feedback requests
- `list_feedback_templates` — List feedback templates
- `get_feedback_template` — Get a template by ID
- `list_feedback_template_employees` — List employees for a template
- `list_feedback_template_providers` — List providers for a template

### Goals & Milestones
- `create_goal` — Create a new goal
- `get_goal` — Get a goal by ID
- `update_goal` — Update a goal
- `delete_goal` — Delete a goal
- `list_goal_assessments` — List assessments for a goal
- `goal_checkin` — Update milestone progress
- `list_goal_comments` — List comments for a goal
- `search_goal_categories` — Search goal categories
- `filter_goals` — Filter goals with 20+ parameters
- `search_goals` — Search goals by name

### Groups
- `list_admin_groups` — List admin groups
- `get_admin_group` — Get a group by ID

### Hashtags
- `list_hashtags` — List hashtags

### Integrations
- `get_milestone_integration` — Get integration details

### Recognitions
- `list_recognitions` — List recognitions

### Report Runs
- `list_report_runs` — List report runs
- `create_report_run` — Create a report run
- `get_report_run` — Get a report run by ID

### Teams
- `list_teams` — List teams
- `get_team` — Get a team by ID

### Users
- `list_users` — List users
- `get_user` — Get a user by ID
- `bulk_edit_users` — Create or update multiple users
- `bulk_clear_employee_ids` — Clear employee IDs for multiple users
- `list_admins` — List admin users and roles
- `update_user_roles` — Update roles for users
- `search_users` — Search users by name or email
