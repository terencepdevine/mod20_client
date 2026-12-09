import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useCreateSystem } from "../../hooks/useCreateSystem";

// Components
import Button from "../../components/Button/Button";
import ContentTitle from "../../components/ContentTitle/ContentTitle";
import Form from "../../components/Form/Form";
import Input from "../../components/Input/Input";
import TextEditor from "../../components/TextEditor/TextEditor";

interface SystemCreateFormData {
  name: string;
  introduction: {
    introduction?: string;
    excerpt?: string;
  };
}

const AdminSystemNewSimple: React.FC = () => {
  const { mutate: createSystem, isPending: isCreating } = useCreateSystem();
  const { register, handleSubmit, control } = useForm<SystemCreateFormData>();

  const onSubmit: SubmitHandler<SystemCreateFormData> = (data) => {
    console.log("Form data received:", data);

    // Build system data with nested structure
    const systemData = {
      name: data.name,
      introduction: {
        introduction: data.introduction?.introduction || "",
        excerpt: data.introduction?.excerpt || "",
      },
      gameplay: {
        abilities: [],
        skills: [],
        mentalSystem: {
          enabled: false,
        },
      },
      guide: {},
    };

    console.log("System data to send:", systemData);
    createSystem(systemData);
  };

  return (
    <div className="content-wrap">
      <ContentTitle entityType="system">Create New System</ContentTitle>
      <Form
        className="content"
        onSubmit={handleSubmit(onSubmit)}
        style={{
          opacity: isCreating ? 0.8 : 1,
          transition: "opacity 0.2s ease",
        }}
      >
        <div className="content__main">
          <Input
            type="text"
            placeholder="Enter system name..."
            label="System Name"
            variant="lg"
            disabled={isCreating}
            {...register("name", { required: "System name is required" })}
          />

          <TextEditor
            control={control}
            defaultValue=""
            name="introduction.introduction"
            label="Introduction"
            placeholder="Enter system introduction..."
          />

          <Input
            type="text"
            placeholder="Brief description for cards and listings..."
            label="Excerpt (Optional)"
            disabled={isCreating}
            {...register("introduction.excerpt")}
          />

          <div style={{ marginTop: "var(--spacing-6)" }}>
            <Button type="submit" variant="primary" disabled={isCreating}>
              {isCreating ? "Creating System..." : "Create System"}
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
};

export default AdminSystemNewSimple;
