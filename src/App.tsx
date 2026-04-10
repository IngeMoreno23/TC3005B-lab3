import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import { useEffect, useState, type JSX, type ChangeEvent } from "react";
import "./App.css";
import supabase from "./supabase-client.ts";

// Interfaz para tipar las tareas
interface Todo {
  id: number;
  name: string;
  is_completed: boolean;
  created_at: string;
}

function App(): JSX.Element {
  const [todoList, setTodoList] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState<string>("");

  useEffect(() => {
    consulta();
  }, []);

  const consulta = async (): Promise<void> => {
    const { data, error } = await supabase.from("tareas").select("*");
    console.log(data);
    if (error) {
      console.log("Error de conexion en consulta: ", error);
    } else {
      setTodoList((data as Todo[]) || []);
    }
  };

  const fetchTodos = async (): Promise<void> => {
    const { data, error } = await supabase.from("tareas").select("*");
    if (error) {
      console.log("Error fetching: ", error);
    } else {
      setTodoList((data as Todo[]) || []);
    }
  };

  const addTodo = async (): Promise<void> => {
    const newTodoData = {
      name: newTodo,
      is_completed: false,
    };

    const { data, error } = await supabase
      .from("tareas")
      .insert([newTodoData])
      .select()
      .single();

    if (error) {
      console.log("Error adding todo: ", error);
    } else if (data) {
      setTodoList((prev) => [...prev, data as Todo]);
      setNewTodo("");
    }
  };

  const completeTask = async (
    id: number,
    is_completed: boolean
  ): Promise<void> => {
    const { error } = await supabase
      .from("tareas")
      .update({ is_completed: !is_completed })
      .eq("id", id);

    if (error) {
      console.log("error toggling task: ", error);
    } else {
      const updatedTodoList = todoList.map((todo) =>
        todo.id === id
          ? { ...todo, is_completed: !is_completed }
          : todo
      );
      setTodoList(updatedTodoList);
    }
  };

  const deleteTask = async (id: number): Promise<void> => {
    const { error } = await supabase
      .from("tareas")
      .delete()
      .eq("id", id);

    if (error) {
      console.log("error deleting task: ", error);
    } else {
      setTodoList((prev) =>
        prev.filter((todo) => todo.id !== id)
      );
    }
  };

  return (
    <div>
      <h1>Todo List</h1>

      <div>
        <input
          type="text"
          placeholder="New Todo..."
          value={newTodo}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setNewTodo(e.target.value)
          }
        />
        <button onClick={addTodo}>Add Todo Item</button>
      </div>

      <ul>
        {todoList.map((todo) => (
          <li key={todo.id}>
            <p>{todo.name}</p>
            <button
              onClick={() =>
                completeTask(todo.id, todo.is_completed)
              }
            >
              {todo.is_completed ? "Undo" : "Complete Task"}
            </button>
            <button onClick={() => deleteTask(todo.id)}>
              Delete Task
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;