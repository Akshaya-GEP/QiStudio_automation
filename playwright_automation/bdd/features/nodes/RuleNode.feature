@nodes @rule_node
Feature: Rule Node Validation

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @positive
  Scenario: Rule Node - Successful Branching
    Given I create a JSON agent named "Rule Node Positive" with description "test rule branching" using "bdd/data/nodes/rule-node/positive.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger rule" with these rules:
      | Rule           | Value                               |
      | keywords       | rule, branch, condition             |
      | expectedIntent | The agent follows conditional logic  |

  @negative @edge_case
  Scenario: Rule Node - Handle Evaluation Error
    Given I create a JSON agent named "Rule Node Negative" with description "test rule error" using "bdd/data/nodes/rule-node/negative.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger error" with these rules:
      | Rule           | Value                               |
      | keywords       | error, evaluation, invalid          |
      | minKeywords    | 1                                   |

  @positive @multi_turn @llm_validator
  Scenario: Rule Node - Multi-turn conversation (n=2) with LLM validator
    Given I create a JSON agent named "Rule Node Positive" with description "test rule branching" using "bdd/data/nodes/rule-node/positive.json"
    And I run the agent workflow
    Then the chat interface should be visible
    Given I load conversation turns from "bdd/data/validation/rule-node-turns.json"
    Then the agent conversation should match the loaded turns
