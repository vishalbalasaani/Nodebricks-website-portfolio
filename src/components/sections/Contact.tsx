import { Phone } from "lucide-react";
import { getWhatsAppLink, siteConfig } from "@/config/site";
import { MotionReveal, SectionDivider } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[18px] w-[18px] shrink-0 text-[#25D366]"
      aria-hidden="true"
    >
      <path d="M12.004 2a9.99 9.99 0 0 0-8.57 15.137L2 22l5.015-1.394A9.995 9.995 0 1 0 12.004 2Zm5.828 14.122c-.246.694-1.434 1.326-1.994 1.406-.512.075-1.158.106-1.872-.121-.434-.138-.99-.322-1.703-.63-2.996-1.294-4.953-4.321-5.103-4.521-.15-.2-1.219-1.622-1.219-3.095 0-1.472.77-2.196 1.044-2.495.274-.3.598-.374.797-.374.2 0 .398.002.573.01.184.009.43-.07.673.514.249.598.847 2.067.922 2.217.074.15.124.324.025.524-.1.2-.15.324-.3.498-.15.175-.314.39-.449.524-.15.15-.306.312-.131.612.174.3.776 1.281 1.667 2.075 1.145 1.021 2.11 1.337 2.41 1.487.299.15.474.125.648-.075.175-.2.748-.872.948-1.172.199-.3.398-.25.673-.15.274.1 1.744.822 2.043.972.3.15.498.225.573.349.075.125.075.724-.171 1.418Z" />
    </svg>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 overflow-x-clip bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
        <SectionDivider />
        <MotionReveal>
          <div className="py-7 sm:py-9">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-6">
                <SectionHeading
                  id="contact-heading"
                  title="Have a Website Project in Mind?"
                  description="Message us on WhatsApp or call directly to discuss your website."
                />
              </div>

              <div className="divide-y divide-[#242428] lg:col-span-5 lg:col-start-8">
                {siteConfig.contact.channels.map((channel) => (
                  <div
                    key={channel.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="text-sm font-medium text-[#E4E4E7]">
                      {channel.label}
                    </span>

                    <div className="flex items-center gap-2.5">
                      <a
                        href={getWhatsAppLink(channel.whatsappDigits)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Message ${channel.label} on WhatsApp`}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#29292E] bg-[#141417] px-4 text-sm font-medium text-[#F4F4F5] transition-colors duration-200 hover:border-[#25D366]/60 hover:bg-[#1B1F1D] sm:flex-none sm:px-5"
                      >
                        <WhatsAppIcon />
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${channel.telNumber}`}
                        aria-label={`Call ${channel.label}`}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#29292E] bg-[#141417] px-4 text-sm font-medium text-[#F4F4F5] transition-colors duration-200 hover:border-[#F15A24] hover:text-white sm:flex-none sm:px-5"
                      >
                        <Phone
                          className="h-4 w-4 shrink-0 text-[#F15A24]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
