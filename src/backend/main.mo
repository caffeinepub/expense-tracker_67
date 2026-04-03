import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";



actor {
  let transactions = Map.empty<Nat, Transaction>();
  let categories = Map.empty<Nat, Category>();

  var nextTransactionId = 1;
  var nextCategoryId = 1;

  var defaultCategoriesSeeded = false;

  type Transaction = {
    id : Nat;
    amount : Float;
    description : Text;
    categoryId : Nat;
    transactionType : TransactionType;
    date : Text;
  };

  type Category = {
    id : Nat;
    name : Text;
    color : Text;
    budget : Float;
  };

  type TransactionType = {
    #income;
    #expense;
  };

  type MonthlyStats = {
    income : Float;
    expenses : Float;
    balance : Float;
  };

  module Entries {
    public func compare((key1, _) : (Nat, Transaction), (key2, _) : (Nat, Transaction)) : Order.Order {
      Nat.compare(key1, key2);
    };
  };

  module CategoryEntries {
    public func compare((key1, _) : (Nat, Category), (key2, _) : (Nat, Category)) : Order.Order {
      Nat.compare(key1, key2);
    };
  };

  module Transaction {
    public func compare(trans1 : Transaction, trans2 : Transaction) : Order.Order {
      Nat.compare(trans1.id, trans2.id);
    };

    public func compareByAmount(trans1 : Transaction, trans2 : Transaction) : Order.Order {
      Float.compare(trans1.amount, trans2.amount);
    };
  };

  module Category {
    public func compare(cat1 : Category, cat2 : Category) : Order.Order {
      Nat.compare(cat1.id, cat2.id);
    };
  };

  public shared ({ caller }) func seedDefaultCategories() : async () {
    if (defaultCategoriesSeeded) { return };
    let defaultCategories = [
      { name = "Food"; color = "#FF6384" },
      { name = "Transport"; color = "#36A2EB" },
      { name = "Shopping"; color = "#FFCE56" },
      { name = "Health"; color = "#4BC0C0" },
      { name = "Entertainment"; color = "#9966FF" },
      { name = "Other"; color = "#FF9F40" },
    ];

    for (defaultCat in defaultCategories.values()) {
      let category : Category = {
        id = nextCategoryId;
        name = defaultCat.name;
        color = defaultCat.color;
        budget = 0.0;
      };
      categories.add(nextCategoryId, category);
      nextCategoryId += 1;
    };
    defaultCategoriesSeeded := true;
  };

  public shared ({ caller }) func addTransaction(amount : Float, description : Text, categoryId : Nat, transactionType : TransactionType, date : Text) : async Nat {
    if (not categories.containsKey(categoryId)) {
      Runtime.trap("Category does not exist");
    };

    let transaction : Transaction = {
      id = nextTransactionId;
      amount;
      description;
      categoryId;
      transactionType;
      date;
    };
    transactions.add(nextTransactionId, transaction);
    let id = nextTransactionId;
    nextTransactionId += 1;
    id;
  };

  public shared ({ caller }) func updateTransaction(id : Nat, amount : Float, description : Text, categoryId : Nat, transactionType : TransactionType, date : Text) : async () {
    switch (transactions.get(id)) {
      case (null) { Runtime.trap("Transaction not found") };
      case (?existingTransaction) {
        let updatedTransaction : Transaction = {
          id = existingTransaction.id;
          amount;
          description;
          categoryId;
          transactionType;
          date;
        };
        transactions.add(id, updatedTransaction);
      };
    };
  };

  public shared ({ caller }) func deleteTransaction(id : Nat) : async () {
    if (not transactions.containsKey(id)) {
      Runtime.trap("Transaction not found");
    };
    transactions.remove(id);
  };

  public shared ({ caller }) func addCategory(name : Text, color : Text, budget : Float) : async Nat {
    let category : Category = {
      id = nextCategoryId;
      name;
      color;
      budget;
    };

    categories.add(nextCategoryId, category);
    let id = nextCategoryId;
    nextCategoryId += 1;
    id;
  };

  public shared ({ caller }) func updateCategory(id : Nat, name : Text, color : Text, budget : Float) : async () {
    switch (categories.get(id)) {
      case (null) { Runtime.trap("Category not found") };
      case (?existingCategory) {
        let updatedCategory : Category = {
          id = existingCategory.id;
          name;
          color;
          budget;
        };
        categories.add(id, updatedCategory);
      };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    if (not categories.containsKey(id)) {
      Runtime.trap("Category not found");
    };
    categories.remove(id);
  };

  public query ({ caller }) func getCategories() : async [Category] {
    let categoriesArray = categories.values().toArray();
    categoriesArray.sort();
  };

  public query ({ caller }) func getTransactions() : async [Transaction] {
    transactions.toArray().sort().map(func(entry) { entry.1 });
  };

  public query ({ caller }) func getTransactionsByAmount() : async [Transaction] {
    transactions.values().toArray().sort(Transaction.compareByAmount);
  };
};

