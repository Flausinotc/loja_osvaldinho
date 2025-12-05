import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, MessageCircle, Mail, Phone, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Support() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }
    toast.success("Mensagem enviada! Entraremos em contato em breve.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Suporte</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* Support Content */}
      <section className="container mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">Como Podemos Ajudar?</h2>
          <p className="text-lg text-muted-foreground">
            Estamos aqui para responder suas dúvidas e resolver seus problemas
          </p>
        </div>

        {/* Contact Methods */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* WhatsApp */}
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <MessageCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="font-bold text-foreground mb-2">WhatsApp</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Resposta rápida via WhatsApp
            </p>
            <a href="https://wa.me/5517991293260" target="_blank" rel="noopener noreferrer">
              <Button className="w-full bg-green-500 hover:bg-green-600">
                Abrir WhatsApp
              </Button>
            </a>
          </Card>

          {/* Email */}
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <Mail className="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <h3 className="font-bold text-foreground mb-2">Email</h3>
            <p className="text-sm text-muted-foreground mb-4">
              suporte@manusstore.com.br
            </p>
            <a href="mailto:suporte@manusstore.com.br">
              <Button variant="outline" className="w-full">
                Enviar Email
              </Button>
            </a>
          </Card>

          {/* Phone */}
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <Phone className="w-12 h-12 text-purple-500 mx-auto mb-4" />
            <h3 className="font-bold text-foreground mb-2">Telefone</h3>
            <p className="text-sm text-muted-foreground mb-4">
              +55 17 99129-3260
            </p>
            <a href="tel:+5517991293260">
              <Button variant="outline" className="w-full">
                Ligar
              </Button>
            </a>
          </Card>

          {/* Hours */}
          <Card className="p-6 text-center hover:shadow-lg transition-shadow">
            <Clock className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h3 className="font-bold text-foreground mb-2">Horário</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Seg-Sex: 9h às 18h
            </p>
            <Button variant="outline" className="w-full" disabled>
              Horário de Atendimento
            </Button>
          </Card>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto">
          <Card className="p-8">
            <h3 className="text-2xl font-bold text-foreground mb-6">Envie-nos uma Mensagem</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-foreground mb-2">Nome</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Seu nome"
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="seu@email.com"
                    className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-2">Assunto</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Selecione um assunto</option>
                  <option value="pedido">Dúvida sobre Pedido</option>
                  <option value="produto">Dúvida sobre Produto</option>
                  <option value="entrega">Problema com Entrega</option>
                  <option value="devolucao">Devolução/Troca</option>
                  <option value="outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-foreground mb-2">Mensagem</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Descreva seu problema ou dúvida..."
                  rows={6}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                Enviar Mensagem
              </Button>
            </form>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold text-foreground mb-8 text-center">Perguntas Frequentes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card className="p-6">
              <h4 className="font-bold text-foreground mb-2">Como faço para rastrear meu pedido?</h4>
              <p className="text-sm text-muted-foreground">
                Você pode rastrear seu pedido acessando sua conta e clicando em "Rastrear Pedido" no histórico de pedidos.
              </p>
            </Card>

            <Card className="p-6">
              <h4 className="font-bold text-foreground mb-2">Qual é o prazo de entrega?</h4>
              <p className="text-sm text-muted-foreground">
                O prazo varia de acordo com o produto. Você pode ver o prazo específico na página do produto.
              </p>
            </Card>

            <Card className="p-6">
              <h4 className="font-bold text-foreground mb-2">Como faço uma devolução?</h4>
              <p className="text-sm text-muted-foreground">
                Entre em contato conosco pelo WhatsApp ou email para solicitar uma devolução. Temos 30 dias de garantia.
              </p>
            </Card>

            <Card className="p-6">
              <h4 className="font-bold text-foreground mb-2">Quais são as formas de pagamento?</h4>
              <p className="text-sm text-muted-foreground">
                Aceitamos cartão de crédito, PIX e boleto. Escolha a forma que preferir no checkout.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
