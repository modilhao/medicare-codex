import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

interface LeadData {
  name: string;
  email: string;
  company: string;
  phone?: string;
  message?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: NextRequest) {
  let data: LeadData;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Body inválido." }, { status: 400 });
  }

  const { name, email, company, phone, message } = data;

  if (!name || !email || !company) {
    return NextResponse.json(
      { error: "Nome, email e empresa são obrigatórios." },
      { status: 400 }
    );
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Email inválido." }, { status: 400 });
  }

  const leadEmail = process.env.LEAD_EMAIL || "marcelo@21robots.com";
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    await resend.emails.send({
      from: "21 Robots <leads@21robots.com>",
      to: leadEmail,
      subject: `Novo lead: ${name} — ${company}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px;">
          <h2 style="color: #6366f1;">Novo Lead — 21 Robots</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; font-weight: bold; color: #555;">Nome</td>
              <td style="padding: 8px;">${name}</td>
            </tr>
            <tr style="background: #f9f9f9;">
              <td style="padding: 8px; font-weight: bold; color: #555;">Email</td>
              <td style="padding: 8px;"><a href="mailto:${email}">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold; color: #555;">Empresa</td>
              <td style="padding: 8px;">${company}</td>
            </tr>
            ${
              phone
                ? `<tr style="background: #f9f9f9;">
              <td style="padding: 8px; font-weight: bold; color: #555;">Telefone</td>
              <td style="padding: 8px;">${phone}</td>
            </tr>`
                : ""
            }
            ${
              message
                ? `<tr>
              <td style="padding: 8px; font-weight: bold; color: #555;">Mensagem</td>
              <td style="padding: 8px;">${message}</td>
            </tr>`
                : ""
            }
          </table>
          <p style="margin-top: 24px; color: #999; font-size: 12px;">
            Lead capturado via chat do site 21robots.com
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Resend error:", err);
    return NextResponse.json(
      { error: "Erro ao enviar. Tente novamente." },
      { status: 500 }
    );
  }
}
