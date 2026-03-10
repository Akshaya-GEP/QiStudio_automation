@llm_validation
Feature: LLM Response Validation

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @llm_validate_agent_creation
  Scenario: Validate agent response for "agent creation"
    When I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    When I set the agent name to "agent creation"
    And I set the agent description to "test validation"
    And I close the properties panel
    And I save the properties panel
    Then the orchestration canvas should be visible
    When I open the JSON editor
    And I paste the agent JSON from "bdd/data/core/agent creation.json"
    And I click Sync changes
    And I close the JSON editor
    And I save the agent workflow
    And I run the agent workflow
    Then the chat interface should be visible
    When I type and send message "What is procurement?" in the chat
    Then the agent should correctly answer the query "What is procurement?" with these rules:
      | Rule           | Value                                   |
      | minLength      | 50                                      |
      | keywords       | goods, services, buying, organization   |
      | minKeywords    | 2                                       |
      | expectedIntent | explanation of procurement process      |

  @multi_turn_validation
  Scenario: Multi-turn conversation validation with custom selectors
    When I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    When I set the agent name to "multi-turn agent"
    And I set the agent description to "test multi-turn"
    And I close the properties panel
    And I save the properties panel
    Then the orchestration canvas should be visible
    When I open the JSON editor
    And I paste the agent JSON from "bdd/data/core/agent creation.json"
    And I click Sync changes
    And I close the JSON editor
    And I save the agent workflow
    And I run the agent workflow
    Then the chat interface should be visible
    And I use chat user query selector "Type your message here... (press enter to send)" and agent response selector "p.mb-0"
    Then the agent conversation over 2 turns should match:
      | userMessage                | expectedResponse                    | matchType |
      | hi                         | Hi! How can I help                 | contains  |
      | who is president of india? | Droupadi Murmu                     | contains  |

  @loaded_turns_json @llm_node
  Scenario: Validate agent with conversation turns loaded from JSON (llm-node)
    Given I create a JSON agent named "LLM Node Loaded Turns" with description "test loaded turns" using "bdd/data/nodes/llm-node/positive.json"
    And I run the agent workflow
    Then the chat interface should be visible
    Given I load conversation turns from "bdd/data/validation/llm-node-turns.json"
    Then the agent conversation should match the loaded turns

  @loaded_turns_min_score @llm_node
  Scenario: Validate agent with loaded turns and minimum score threshold
    Given I create a JSON agent named "LLM Node Score Check" with description "test score" using "bdd/data/nodes/llm-node/positive.json"
    And I run the agent workflow
    Then the chat interface should be visible
    Given I load conversation turns from "bdd/data/validation/llm-node-turns.json"
    Then the agent conversation should match the loaded turns and meet minimum score 0

  @llm_generated_turns
  Scenario: Validate agent with LLM-generated conversation turns
    Given I create a JSON agent named "LLM Node Generated" with description "test generated turns" using "bdd/data/nodes/llm-node/positive.json"
    And I run the agent workflow
    Then the chat interface should be visible
    Given I generate 2 conversation turns using the LLM for scenario "general greeting and a short factual question"
    Then the agent conversation should match the loaded turns and meet minimum score 0
