"use client";
import { toast } from "sonner";
import { useState } from "react";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Template } from "@/types";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import TemplateCard from "@/components/home/TemplateCard";
import { blankTemplate, featuredTemplates, templates } from "@/lib/templates";

const categories = [...new Set(templates.map(({ category }) => category))];

const TemplateGallery = () => {
  const router = useRouter();
  const create = useMutation(api.documents.create);
  const [isOpen, setIsOpen] = useState(false);
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const onSelect = ({ id, label, initialContent }: Template) => {
    setCreatingId(id);
    create({
      title: id === blankTemplate.id ? "Untitled document" : label,
      initialContent,
    })
      .then((documentId) => router.push(`/document/${documentId}`))
      .catch(() => {
        toast.error("Couldn't create the document. Please try again.");
        setCreatingId(null);
      });
  };

  const renderCard = (template: Template) => (
    <TemplateCard
      template={template}
      disabled={creatingId !== null}
      isCreating={creatingId === template.id}
      onSelect={onSelect}
    />
  );

  return (
    <section aria-labelledby="templates-heading" className="border-b bg-canvas">
      <Carousel className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex min-h-8 items-center gap-2">
          <h2 id="templates-heading" className="mr-auto font-medium">
            {isOpen ? "Template gallery" : "Start a new document"}
          </h2>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "Close gallery" : "All templates"}
            {isOpen ? <ChevronsDownUp /> : <ChevronsUpDown />}
          </Button>
          {!isOpen && (
            <div className="flex gap-2 xl:hidden">
              <CarouselPrevious className="static translate-y-0" />
              <CarouselNext className="static translate-y-0" />
            </div>
          )}
        </div>
        {isOpen ? (
          <div className="space-y-8">
            {categories.map((category) => (
              <section key={category}>
                <h3 className="mb-3 text-sm font-medium text-muted-foreground">
                  {category}
                </h3>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {templates
                    .filter((template) => template.category === category)
                    .map((template) => (
                      <li key={template.id}>{renderCard(template)}</li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <CarouselContent>
            {featuredTemplates.map((template) => (
              <CarouselItem
                key={template.id}
                className="basis-[42%] sm:basis-[28%] md:basis-1/5 xl:basis-[14.2857%]"
              >
                {renderCard(template)}
              </CarouselItem>
            ))}
          </CarouselContent>
        )}
      </Carousel>
    </section>
  );
};

export default TemplateGallery;
