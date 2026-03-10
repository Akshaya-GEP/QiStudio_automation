@nodes @shared_tools
Feature: Agent Node - Shared Tools

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @positive
  Scenario: Shared Tool - Successful Resolution
    Given I create a JSON agent named "Shared Tools Positive" with description "test shared tool" using "bdd/data/nodes/agent-shared-tools/positive.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Use shared tool" with these rules:
      | Rule           | Value                               |
      | keywords       | shared, tool, resolved              |
      | expectedIntent | The agent resolves a shared tool     |

  @negative @edge_case
  Scenario: Shared Tool - Handle Resolution Error
    Given I create a JSON agent named "Shared Tools Negative" with description "test resolution failure" using "bdd/data/nodes/agent-shared-tools/negative.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger resolution error" with these rules:
      | Rule           | Value                               |
      | keywords       | error, resolve, not found           |
      | minKeywords    | 1                                   |
