@nodes @mcp_tools
Feature: Agent Node - MCP Tools

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @positive
  Scenario: MCP Tool - Successful Call
    Given I create a JSON agent named "MCP Tools Positive" with description "test mcp tool" using "bdd/data/nodes/agent-mcp-tools/positive.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Call mcp tool" with these rules:
      | Rule           | Value                               |
      | keywords       | mcp, handshake, protocol            |
      | expectedIntent | The agent executes an MCP tool call |

  @negative @edge_case
  Scenario: MCP Tool - Handle Connection Error
    Given I create a JSON agent named "MCP Tools Negative" with description "test mcp failure" using "bdd/data/nodes/agent-mcp-tools/negative.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger mcp error" with these rules:
      | Rule           | Value                               |
      | keywords       | error, mcp, connection, timeout     |
      | minKeywords    | 1                                   |
