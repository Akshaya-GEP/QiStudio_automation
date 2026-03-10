@create_run_delete
Feature: Full Lifecycle - Create, Run, and Delete

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @lifecycle
  Scenario: End-to-End Lifecycle of an Agent
    # 1. Create
    Given I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    And I set the agent name to "Restored Lifecycle Agent"
    And I save the properties panel
    And I close the properties panel

    # 2. Run
    When I run the agent workflow
    Then the chat interface should be visible
    And I type and send message "Hello" in the chat
    And I receive a response in the chat

    # 3. Delete
    Then I delete the agent workflow
    And the agent should no longer exist in the list
