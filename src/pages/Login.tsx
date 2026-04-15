import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Login() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(user, pass)) {
      navigate("/dashboard");
    } else {
      setError("Credenciales incorrectas");
    }
  };

  return (
    <div id="login-page" className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card id="login-card" className="w-full max-w-md shadow-lg">
        <CardHeader id="login-header" className="text-center space-y-2">
          <CardTitle className="text-2xl font-heading font-bold text-primary">ClassManager Pro</CardTitle>
          <CardDescription>Sistema de Gestión Académica para Profesores</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="input-username">Usuario</Label>
              <Input id="input-username" value={user} onChange={e => setUser(e.target.value)} placeholder="admin" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="input-password">Contraseña</Label>
              <Input id="input-password" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••" required />
            </div>
            {error && <p id="login-error" className="text-sm text-destructive">{error}</p>}
            <Button id="btn-login" type="submit" className="w-full">Iniciar Sesión</Button>
            <p id="login-hint" className="text-xs text-muted-foreground text-center">Usuario: admin / Contraseña: admin123</p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
