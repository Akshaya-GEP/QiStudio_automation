@nodes @system_tools
Feature: Agent Node - System Tools

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @positive
  Scenario: System Tool - Successful Invocation
    Given I create a JSON agent named "System Tools Positive" with description "test built-in tool" using "bdd/data/nodes/agent-system-tools/positive.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Use system tool" with these rules:
      | Rule           | Value                               |
      | keywords       | system, tool, execution             |
      | expectedIntent | The agent calls a built-in tool      |

  @negative @edge_case
  Scenario: System Tool - Handle Invocation Error
    Given I create a JSON agent named "System Tools Negative" with description "test tool failure" using "bdd/data/nodes/agent-system-tools/negative.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger tool error" with these rules:
      | Rule           | Value                               |
      | keywords       | error, tool, failed                 |
      | minKeywords    | 1                                   |
