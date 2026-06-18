import React, { useMemo, useState } from "react";
import wechatQrCode from "./img/俱乐部二维码.JPG";
import whatsappQrCode from "./img/whats app QR code.jpg";

const organizerEmail = "chinesemomswa@gmail.com";

const topics = [
  "ASD / ADHD 早期识别 · Early identification of ASD / ADHD",
  "儿童情绪与行为支持 · Emotional and behaviour support",
  "语言发展与沟通能力 · Speech, language and communication",
  "NDIS 申请与服务体系 · NDIS and service pathways",
  "学校支持与资源对接 · School support and resources",
  "家长压力与家庭支持 · Parent wellbeing and family support",
];

const childConcerns = [
  "情绪管理或情绪波动 · Emotional regulation or mood changes",
  "注意力或专注困难 · Attention / focus difficulties",
  "行为问题 · Behaviour challenges",
  "社交互动或沟通 · Social interaction or communication",
  "学习或学校适应 · Learning difficulties or school adjustment",
  "感觉敏感、行为或情绪反应较强 · Sensory sensitivity or strong behavioural/emotional reactions",
  "曾被建议进一步评估 · Has been advised to seek further assessment",
  "已接受相关支持或服务 · Already receiving related support or services",
  "暂无特别担忧 · No concerns",
];

function validateForm(formData) {
  const errors = {};

  if (!formData.parentName.trim()) errors.parentName = "请输入家长 / 监护人姓名 · Please enter parent / guardian name";
  if (!formData.phone.trim()) errors.phone = "请输入手机号码 · Please enter mobile number";
  if (!formData.contactMethod.trim()) errors.contactMethod = "请输入微信号或邮箱地址 · Please enter WeChat ID or email address";
  if (!formData.childAge.trim()) errors.childAge = "请输入孩子年龄 · Please enter child age";
  if (!formData.bringChild) errors.bringChild = "请选择是否会带孩子参加 · Please select whether your child will attend";
  if (!formData.preferredLanguage) errors.preferredLanguage = "请选择您更习惯使用的沟通语言 · Please select your preferred language";
  if (!formData.privacyConsent) errors.privacyConsent = "请确认隐私与信息收集同意 · Please confirm privacy consent";
  if (!formData.childSafetyConsent) errors.childSafetyConsent = "请确认儿童活动区安全说明 · Please confirm child activity area notice";

  return errors;
}

export default function FamilySupportForumRegistration() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    parentName: "",
    phone: "",
    contactMethod: "",
    childAge: "",
    bringChild: "",
    childActivity: "",
    preferredLanguage: "",
    selectedTopics: [],
    selectedConcerns: [],
    notes: "",
    promoCode: "",
    privacyConsent: false,
    childSafetyConsent: false,
  });

  const selectedTopicText = useMemo(() => {
    return formData.selectedTopics.length > 0 ? formData.selectedTopics.join("；") : "暂未选择 · Not selected";
  }, [formData.selectedTopics]);

  const selectedConcernText = useMemo(() => {
    return formData.selectedConcerns.length > 0 ? formData.selectedConcerns.join("；") : "暂未选择 · Not selected";
  }, [formData.selectedConcerns]);

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError("");
  };

  const toggleListItem = (field, item) => {
    setFormData((current) => {
      const currentList = current[field];
      const hasItem = currentList.includes(item);
      return {
        ...current,
        [field]: hasItem
          ? currentList.filter((value) => value !== item)
          : [...currentList, item],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm(formData);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsSubmitting(true);
      setSubmitError("");

      try {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || "Submission failed");
        }

        setSubmitted(true);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Submission failed";
        setSubmitError(`提交失败：${message} · Submission failed: ${message}`);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (submitted) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center p-6">
        <section className="max-w-xl w-full rounded-3xl bg-white shadow-xl p-8 text-center space-y-5">
          <div className="mx-auto h-14 w-14 rounded-full bg-rose-100 flex items-center justify-center text-3xl">💛</div>
          <h1 className="text-2xl font-bold text-gray-800">报名已提交 · Registration Submitted</h1>
          <p className="text-gray-600 leading-relaxed">
            感谢您的报名。西澳妈妈俱乐部小助手将会与您联系确认报名信息。<br />
            Thank you for registering. Our team will contact you to confirm your registration.
          </p>
          <div className="rounded-2xl bg-orange-50 p-4 text-left text-sm text-gray-700 space-y-2">
            <p><strong>家长姓名 Parent name：</strong>{formData.parentName}</p>
            <p><strong>联系电话 Mobile：</strong>{formData.phone}</p>
            <p><strong>微信号或邮箱 WeChat / Email：</strong>{formData.contactMethod}</p>
            <p><strong>沟通语言 Preferred language：</strong>{formData.preferredLanguage || "未选择 · Not selected"}</p>
            <p><strong>孩子情况担忧 Child concerns：</strong>{selectedConcernText}</p>
            <p><strong>关注主题 Forum topics：</strong>{selectedTopicText}</p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
          >
            返回修改报名信息 · Edit Registration
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="rounded-3xl bg-white shadow-md overflow-hidden">
          <div className="bg-orange-100 p-8 text-center space-y-3">
            <p className="text-sm tracking-wide text-orange-700 font-medium">在西澳多元文化部门支持下 · Supported by OMI</p>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">看见孩子 · 支持家庭</h1>
            <h2 className="text-xl md:text-2xl font-semibold text-gray-700">儿童发展与家庭支持论坛报名</h2>
            <p className="text-base font-medium text-gray-700">Child Development & Family Support Forum Registration</p>
            <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
              西澳妈妈俱乐部联合专业团队，为家长提供关于儿童发展、ASD / ADHD、情绪行为支持、NDIS 与学校资源的实用信息。<br />
              Chinese Mums Association WA works with professionals to provide practical information on child development, ASD / ADHD, emotional and behavioural support, NDIS and school resources.
            </p>
          </div>

          <div className="p-6 md:p-8 grid md:grid-cols-3 gap-4 text-gray-700">
            <InfoCard icon="📅" title="时间 · Date / Time" lines={["Sunday 28/06", "2:00pm – 5:00pm"]} />
            <InfoCard icon="📍" title="地点 · Venue" lines={["Shirley Strickland Pavilion", "100 Coogee Rd, Ardross"]} />
            <InfoCard
              icon="🎟️"
              title="报名费 · Fee"
              lines={[
                "报名费 $10.00，付款后报名生效，出席当日请携带报名确认信息（电子或纸质）可退还。",
                "转账支付：Chinese Mums Incorporated",
                "BSB 066 163",
                "ACC 10826196",
              ]}
            />
          </div>
        </header>

        <form onSubmit={handleSubmit} className="rounded-3xl bg-white shadow-md p-6 md:p-8 space-y-8">
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">👨‍👩‍👧 家长 / 监护人信息 · Parent / Guardian Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="姓名 · Name *" error={errors.parentName}>
                <input
                  className="input-field"
                  value={formData.parentName}
                  onChange={(event) => updateField("parentName", event.target.value)}
                  placeholder="请输入您的姓名 · Please enter your name"
                />
              </Field>

              <Field label="手机号码 · Mobile number *" error={errors.phone}>
                <input
                  className="input-field"
                  value={formData.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  placeholder="请输入联系电话 · Please enter mobile number"
                />
              </Field>

              <Field label="联系方式：微信号或邮箱地址 · Contact: WeChat ID or Email *" error={errors.contactMethod} className="md:col-span-2">
                <input
                  className="input-field"
                  value={formData.contactMethod}
                  onChange={(event) => updateField("contactMethod", event.target.value)}
                  placeholder="请输入微信号或邮箱地址 · Please enter WeChat ID or email address"
                />
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">🌏 沟通语言 · Preferred Language</h3>

            <Field
              label="您更习惯使用的沟通语言 / Preferred language *"
              error={errors.preferredLanguage}
            >
              <div className="grid md:grid-cols-3 gap-3">
                <label className="flex items-center gap-3 rounded-xl bg-orange-50 p-4 cursor-pointer hover:bg-orange-100">
                  <input
                    type="radio"
                    name="preferredLanguage"
                    checked={formData.preferredLanguage === "chinese"}
                    onChange={() => updateField("preferredLanguage", "chinese")}
                    className="h-4 w-4 accent-orange-600"
                  />
                  <span>中文 Chinese</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl bg-orange-50 p-4 cursor-pointer hover:bg-orange-100">
                  <input
                    type="radio"
                    name="preferredLanguage"
                    checked={formData.preferredLanguage === "bilingual"}
                    onChange={() => updateField("preferredLanguage", "bilingual")}
                    className="h-4 w-4 accent-orange-600"
                  />
                  <span>中英双语 Bilingual</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl bg-orange-50 p-4 cursor-pointer hover:bg-orange-100">
                  <input
                    type="radio"
                    name="preferredLanguage"
                    checked={formData.preferredLanguage === "english"}
                    onChange={() => updateField("preferredLanguage", "english")}
                    className="h-4 w-4 accent-orange-600"
                  />
                  <span>英文 English</span>
                </label>
              </div>
            </Field>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">🧒 孩子信息 · Child Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="孩子年龄 · Child age *" error={errors.childAge}>
                <input
                  className="input-field"
                  value={formData.childAge}
                  onChange={(event) => updateField("childAge", event.target.value)}
                  placeholder="例如：6岁 · e.g. 6 years old"
                />
              </Field>

              <Field label="是否会带孩子参加？ · Will your child attend? *" error={errors.bringChild}>
                <select
                  className="input-field"
                  value={formData.bringChild}
                  onChange={(event) => updateField("bringChild", event.target.value)}
                >
                  <option value="">请选择 · Please select</option>
                  <option value="yes">会带孩子参加 · Yes</option>
                  <option value="no">不带孩子参加 · No</option>
                  <option value="unsure">暂不确定 · Not sure yet</option>
                </select>
              </Field>

              <Field label="孩子是否参加现场儿童文化体验与游玩活动区？ · Will your child join the children's activity area?" className="md:col-span-2">
                <select
                  className="input-field"
                  value={formData.childActivity}
                  onChange={(event) => updateField("childActivity", event.target.value)}
                >
                  <option value="">请选择 · Please select</option>
                  <option value="yes">是，希望参加 · Yes</option>
                  <option value="no">否，不参加 · No</option>
                  <option value="unsure">暂不确定 · Not sure yet</option>
                </select>
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">💛 您对您的孩子是否有以下方面的担忧？</h3>
            <p className="text-sm text-gray-600">Do you have concerns about the following? You may select more than one.</p>
            <div className="grid md:grid-cols-2 gap-3 text-gray-700">
              {childConcerns.map((concern) => (
                <label key={concern} className="flex items-center gap-3 rounded-xl bg-amber-50 p-3 cursor-pointer hover:bg-amber-100">
                  <input
                    type="checkbox"
                    checked={formData.selectedConcerns.includes(concern)}
                    onChange={() => toggleListItem("selectedConcerns", concern)}
                    className="h-4 w-4 accent-orange-600"
                  />
                  <span>{concern}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">🌿 您关注的论坛主题 · Forum Topics of Interest</h3>
            <div className="grid md:grid-cols-2 gap-3 text-gray-700">
              {topics.map((topic) => (
                <label key={topic} className="flex items-center gap-3 rounded-xl bg-orange-50 p-3 cursor-pointer hover:bg-orange-100">
                  <input
                    type="checkbox"
                    checked={formData.selectedTopics.includes(topic)}
                    onChange={() => toggleListItem("selectedTopics", topic)}
                    className="h-4 w-4 accent-orange-600"
                  />
                  <span>{topic}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">📝 特殊需求或备注 · Special Requirements or Notes</h3>
            <textarea
              className="input-field min-h-28 resize-y"
              value={formData.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              placeholder="例如：孩子过敏、感官敏感、需要安静空间、行动不便、语言偏好，或您希望专家回答的问题。\nFor example: allergies, sensory sensitivity, need for a quiet space, mobility needs, language preference, or questions you would like speakers to answer."
            />
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">🎫 活动代码 · Promotion Code</h3>
            <Field label="活动代码 · Promotion code">
              <input
                className="input-field"
                value={formData.promoCode}
                onChange={(event) => updateField("promoCode", event.target.value)}
                placeholder="如有活动代码请填写 · Enter your promotion code if you have one"
              />
            </Field>
          </section>

          <section className="space-y-4 bg-gray-50 rounded-2xl p-4">
            <h3 className="text-lg font-bold text-gray-800">🔒 隐私与同意 · Privacy & Consent</h3>

            <ConsentCheckbox
              checked={formData.privacyConsent}
              onChange={(checked) => updateField("privacyConsent", checked)}
              error={errors.privacyConsent}
            >
              我同意西澳妈妈俱乐部收集以上报名信息，仅用于本次活动报名确认、现场安排及后续联系。<br />
              I agree that Chinese Mums Association WA may collect the above information for event registration, planning and follow-up contact only.
            </ConsentCheckbox>

            <ConsentCheckbox
              checked={formData.childSafetyConsent}
              onChange={(checked) => updateField("childSafetyConsent", checked)}
              error={errors.childSafetyConsent}
            >
              我了解儿童活动区为陪伴型文化体验与游玩活动，家长仍需对孩子的安全与照看负责。<br />
              I understand that the children’s activity area is a supervised cultural and play activity area, and parents remain responsible for their child’s safety and care.
            </ConsentCheckbox>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl text-lg py-4 bg-orange-600 font-bold text-white hover:bg-orange-700 shadow-md disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isSubmitting ? "正在提交 · Submitting..." : "提交报名 · Submit Registration"}
          </button>
          {submitError ? <p className="text-sm text-red-600 text-center">{submitError}</p> : null}
          <div className="rounded-3xl bg-orange-50 border border-orange-100 p-6 text-gray-700 space-y-5">
            <div className="text-center space-y-2">
              <p className="font-semibold text-xl text-gray-800">📮 妈妈俱乐部联系方式 · Contact Information</p>
              <p>
                Email: <a href={`mailto:${organizerEmail}`} className="text-orange-700 font-medium underline underline-offset-2">{organizerEmail}</a>
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-start">
              <div className="bg-white rounded-2xl p-4 shadow-sm text-center space-y-3">
                <h4 className="font-semibold text-gray-800">微信联系 · WeChat</h4>
                <img
                  src={wechatQrCode}
                  alt="WeChat QR Code"
                  className="w-full rounded-xl border border-gray-200"
                />
                <p className="text-sm text-gray-600">扫码添加妈妈俱乐部小助手</p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm text-center space-y-3">
                <h4 className="font-semibold text-gray-800">WhatsApp Group</h4>
                <img
                  src={whatsappQrCode}
                  alt="WhatsApp QR Code"
                  className="w-full rounded-xl border border-gray-200"
                />
                <p className="text-sm text-gray-600">Scan to join our WhatsApp community group</p>
              </div>
            </div>
          </div>
        </form>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          border-radius: 0.875rem;
          border: 1px solid #d1d5db;
          background: white;
          padding: 0.75rem 0.9rem;
          color: #1f2937;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .input-field:focus {
          border-color: #ea580c;
          box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.15);
        }
      `}</style>
    </main>
  );
}

function InfoCard({ icon, title, lines }) {
  return (
    <div className="flex gap-3 items-start rounded-2xl bg-orange-50 p-4">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="font-semibold">{title}</p>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

function Field({ label, error, children, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      {children}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

function ConsentCheckbox({ checked, onChange, error, children }) {
  return (
    <div className="space-y-1">
      <label className="flex gap-3 items-start text-sm text-gray-700 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 h-4 w-4 accent-orange-600"
        />
        <span>{children}</span>
      </label>
      {error ? <p className="text-sm text-red-600 pl-7">{error}</p> : null}
    </div>
  );
}
