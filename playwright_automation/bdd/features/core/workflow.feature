@workflow
Feature: Workflow Management

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @workflow @smoke
  Scenario: Create and Run a Workflow
    When I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    And I set the agent name to "Workflow Test"
    And I save the properties panel
    And I add an LLM node to the canvas
    And I save the agent workflow
    And I run the agent workflow
    Then the chat interface should be visible
