import List "mo:core/List";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  type ToDo = {
    text : Text;
    completed : Bool;
  };

  public type ToDoView = {
    text : Text;
    completed : Bool;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let toDosPerUser = Map.empty<Principal, List.List<ToDo>>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addTodo(text : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: User must be signed in to add todos");
    };

    let userToDos = switch (toDosPerUser.get(caller)) {
      case (?existingToDos) { existingToDos };
      case (null) {
        let toDos = List.empty<ToDo>();
        toDosPerUser.add(caller, toDos);
        toDos;
      };
    };

    userToDos.add({
      text;
      completed = false;
    });
  };

  public query ({ caller }) func getTodos() : async [ToDoView] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: User must be signed in to get todos");
    };

    switch (toDosPerUser.get(caller)) {
      case (?todos) {
        todos.toArray().map<ToDo, ToDoView>(func(todo) { todo });
      };
      case (null) { [] : [ToDoView] };
    };
  };

  public shared ({ caller }) func completeTodo(index : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: User must be signed in to complete todos");
    };

    switch (toDosPerUser.get(caller)) {
      case (null) { Runtime.trap("No todos found") };
      case (?toDos) {
        if (index >= toDos.size()) {
          Runtime.trap("Invalid to-do index");
        };

        let toDosArray = toDos.toVarArray();
        toDosArray[index] := {
          text = toDosArray[index].text;
          completed = true;
        };
        let newToDos = List.fromVarArray(toDosArray);
        toDosPerUser.add(caller, newToDos);
      };
    };
  };

  public shared ({ caller }) func removeTodo(index : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: User must be signed in to remove todos");
    };

    switch (toDosPerUser.get(caller)) {
      case (null) { Runtime.trap("No todos found") };
      case (?toDos) {
        if (index >= toDos.size()) {
          Runtime.trap("Invalid to-do index");
        };

        let allTodos = toDos.toVarArray();
        let newTodosArray = allTodos.sliceToVarArray(0, index);
        let restTodosArray = allTodos.sliceToVarArray(index + 1, allTodos.size() : Nat);

        let newToDos = List.fromVarArray(newTodosArray);
        let restToDos = List.fromVarArray(restTodosArray);

        newToDos.addAll(restToDos.values());
        toDosPerUser.add(caller, newToDos);
      };
    };
  };

  public shared ({ caller }) func updateTodoText(index : Nat, text : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: User must be signed in to update todos");
    };

    switch (toDosPerUser.get(caller)) {
      case (null) { Runtime.trap("No todos found") };
      case (?toDos) {
        if (index >= toDos.size()) {
          Runtime.trap("Invalid to-do index");
        };
        let toDosArray = toDos.toVarArray();
        toDosArray[index] := {
          text = text;
          completed = toDosArray[index].completed;
        };
        let newToDos = List.fromVarArray(toDosArray);
        toDosPerUser.add(caller, newToDos);
      };
    };
  };
};
