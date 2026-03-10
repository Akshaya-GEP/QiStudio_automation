@nodes @llm_node
Feature: LLM Node Validation
  
  # Validates prompt execution and model routing logic.

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @positive
  Scenario: LLM Node - Successful Prompt Execution
    Given I create a JSON agent named "LLM Node Positive" with description "test prompt execution" using "bdd/data/nodes/llm-node/positive.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Execute standard prompt" with these rules:
      | Rule           | Value                               |
      | minLength      | 10                                  |
      | expectedIntent | The agent follows the prompt instructions |

  @negative @edge_case
  Scenario: LLM Node - Handle Invalid Model Routing
    Given I create a JSON agent named "LLM Node Negative" with description "test routing failure" using "bdd/data/nodes/llm-node/negative.json"
    And I run the agent workflow
    Then the agent should correctly answer the query "Trigger routing error" with these rules:
      | Rule           | Value                               |
      | keywords       | error, model, unavailable, routing  |
      | minKeywords    | 1                                   |
      | status         | 200                                 |
