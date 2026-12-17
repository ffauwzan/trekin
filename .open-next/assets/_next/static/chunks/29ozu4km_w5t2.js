(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,58442,56439,22317,e=>{"use strict";e.i(12207);var t=e.i(15193),i=t.m`
  :host {
    display: flex;
    flex-direction: column;
  }

  /* Treat wrapped labels, inputs, and hints as direct children of the host element */
  [part~='form-control'] {
    display: contents;
  }

  /* Label */
  :is([part~='form-control-label'], [part~='label']):has(*:not(:empty)),
  :is([part~='form-control-label'], [part~='label']).has-label {
    display: inline-flex;
    color: var(--wa-form-control-label-color);
    font-weight: var(--wa-form-control-label-font-weight);
    line-height: var(--wa-form-control-label-line-height);
    margin-block-end: 0.5em;
  }

  :host([required]) :is([part~='form-control-label'], [part~='label'])::after {
    content: var(--wa-form-control-required-content);
    margin-inline-start: var(--wa-form-control-required-content-offset);
    color: var(--wa-form-control-required-content-color);
  }

  /* Help text */
  [part~='hint'] {
    display: block;
    color: var(--wa-form-control-hint-color);
    font-weight: var(--wa-form-control-hint-font-weight);
    line-height: var(--wa-form-control-hint-line-height);
    margin-block-start: 0.5em;
    font-size: var(--wa-font-size-smaller);

    &:not(.has-slotted, .has-hint, .has-count) {
      display: none;
    }
  }
`;e.s(["f",0,i],58442);var a=e.i(54479),r=e.i(91909),o=e.i(26499);let l=(0,r.l)(class extends r.C{constructor(e){if(super(e),e.type!==r.x.PROPERTY&&e.type!==r.x.ATTRIBUTE&&e.type!==r.x.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!(0,o.a)(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===a.r||t===a.i)return t;let i=e.element,l=e.name;if(e.type===r.x.PROPERTY){if(t===i[l])return a.r}else if(e.type===r.x.BOOLEAN_ATTRIBUTE){if(!!t===i.hasAttribute(l))return a.r}else if(e.type===r.x.ATTRIBUTE&&i.getAttribute(l)===t+"")return a.r;return(0,o.Z)(e),t}});e.s(["f",0,l],56439),e.s([],22317)},16631,e=>{"use strict";e.i(12207);var t=e.i(15193),i=t.m`
  :host {
    --height: var(--wa-form-control-toggle-size);
    --width: calc(var(--height) * 1.75);
    --thumb-size: 0.75em;

    display: inline-flex;
    line-height: var(--wa-form-control-value-line-height);
  }

  label {
    position: relative;
    display: flex;
    align-items: center;
    font: inherit;
    color: var(--wa-form-control-value-color);
    vertical-align: middle;
    cursor: pointer;
  }

  .switch {
    flex: 0 0 auto;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--width);
    height: var(--height);
    background-color: var(--wa-form-control-background-color);
    border-color: var(--wa-form-control-border-color);
    border-radius: var(--height);
    border-style: var(--wa-form-control-border-style);
    border-width: var(--wa-form-control-border-width);
    transition-property: translate, background, border-color, box-shadow;
    transition-duration: var(--wa-transition-normal);
    transition-timing-function: var(--wa-transition-easing);
  }

  :host([did-ssr]:not(:defined)) .switch {
    transition-property: unset;
    transition-duration: unset;
    transition-timing-function: unset;
  }

  .switch .thumb {
    aspect-ratio: 1 / 1;
    width: var(--thumb-size);
    height: var(--thumb-size);
    background-color: var(--wa-form-control-border-color);
    border-radius: 50%;
    translate: calc((var(--width) - var(--height)) / -2);
    transition: inherit;
  }
  .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / 2);
  }

  .input {
    position: absolute;
    opacity: 0;
    padding: 0;
    margin: 0;
    pointer-events: none;
  }

  /* Focus */
  label:not(.disabled) .input:focus-visible ~ [part~='control'] {
    outline: var(--wa-focus-ring);
    outline-offset: var(--wa-focus-ring-offset);
  }

  /* Checked */
  .checked .switch {
    background-color: var(--wa-form-control-activated-color);
    border-color: var(--wa-form-control-activated-color);
  }

  .checked .switch .thumb {
    background-color: var(--wa-color-surface-default);
    translate: calc((var(--width) - var(--height)) / 2);
  }
  .checked .switch .thumb:dir(rtl) {
    translate: calc((var(--width) - var(--height)) / -2);
  }

  /* Disabled */
  label:has(> :disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }

  [part~='label'] {
    display: inline-block;
    line-height: var(--height);
    margin-inline-start: 0.5em;
    user-select: none;
    -webkit-user-select: none;
  }

  :host([required]) [part~='label']::after {
    content: var(--wa-form-control-required-content);
    color: var(--wa-form-control-required-content-color);
    margin-inline-start: var(--wa-form-control-required-content-offset);
  }

  @media (forced-colors: active) {
    :checked:enabled + .switch:hover .thumb,
    :checked + .switch .thumb {
      background-color: ButtonText;
    }
  }
`,a=e.i(58442),r=e.i(43653),o=e.i(98760),l=e.i(42227),n=e.i(63069),s=e.i(30446),h=e.i(87366),c=e.i(35218),d=e.i(87526),u=e.i(54479),p=e.i(94533);e.i(74576);var f=e.i(65399),b=e.i(20119),v=e.i(62318);e.i(53976);var m=e.i(93090);e.i(34051);var w=e.i(29389);e.i(22317);var g=e.i(56439),k=class extends o.f{constructor(){super(...arguments),this.hasSlotController=new n.f(this,"hint"),this.localize=new c.f(this),this.title="",this.name=null,this._value=this.getAttribute("value")??null,this.size="m",this.disabled=!1,this._checked=null,this.defaultChecked=this.hasAttribute("checked"),this.required=!1,this.hint="",this.withHint=!1}static get validators(){return p.f?[]:[...super.validators,(0,r.f)()]}get value(){return this._value??"on"}set value(e){this._value=e}handleSizeChange(){(0,l.f)(this.localName,this.size)}get checked(){return this.valueHasChanged?!!this._checked:this._checked??this.defaultChecked}set checked(e){this._checked=!!e,this.valueHasChanged=!0}handleClick(){this.hasInteracted=!0,this.checked=!this.checked,this.updateComplete.then(()=>{this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))})}handleKeyDown(e){let t="rtl"===this.localize.dir();if("ArrowLeft"===e.key){if(e.preventDefault(),this.checked===t)return;this.checked=t,this.updateComplete.then(()=>{this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent("input",{bubbles:!0,composed:!0}))})}if("ArrowRight"===e.key){if(e.preventDefault(),!t===this.checked)return;this.checked=!t,this.updateComplete.then(()=>{this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})),this.dispatchEvent(new InputEvent("input",{bubbles:!0,composed:!0}))})}}willUpdate(e){super.willUpdate(e),(e.has("value")||e.has("checked")||e.has("defaultChecked")||e.has("disabled"))&&this.handleValueOrCheckedChange()}handleValueOrCheckedChange(){this.didSSR&&!this.hasUpdated?this.updateComplete.then(()=>{this.handleValueOrCheckedChange()}):(this.setValue(this.checked?this.value:null,this._value),this.updateValidity())}handleStateChange(){this.hasUpdated&&(this.input.checked=this.checked),this.customStates.set("checked",this.checked),this.updateValidity()}handleDisabledChange(){this.updateValidity()}click(){this.input.click()}focus(e){this.input.focus(e)}blur(){this.input.blur()}setValue(e,t){this.checked?this.internals.setFormValue(e??"on",t):this.internals.setFormValue(null,null)}formResetCallback(){this._checked=null,super.formResetCallback(),this.handleValueOrCheckedChange()}render(){let e=this.hasSlotController.test("hint","withHint"),t=!!this.hint||!!e,i=this.didSSR&&!this.hasUpdated?this.checked:this.defaultChecked,a=this.didSSR&&!this.hasUpdated?null:(0,g.f)(this.checked);return u.c`
      <label
        part="base switch"
        class=${(0,m.f)({checked:this.checked,disabled:this.disabled})}
      >
        <input
          class="input"
          type="checkbox"
          title=${this.title}
          name=${(0,w.f)(this.name)}
          value=${(0,w.f)(this.value)}
          .checked=${(0,w.f)(a)}
          ?checked=${i}
          ?disabled=${this.disabled}
          ?required=${this.required}
          role="switch"
          aria-checked=${this.checked?"true":"false"}
          aria-describedby="hint"
          @click=${this.handleClick}
          @keydown=${this.handleKeyDown}
        />

        <span part="control" class="switch">
          <span part="thumb" class="thumb"></span>
        </span>

        <slot part="label" class="label"></slot>
      </label>

      <slot
        id="hint"
        name="hint"
        part="hint"
        class=${(0,m.f)({"has-slotted":t})}
        aria-hidden=${t?"false":"true"}
        >${this.hint}</slot
      >
    `}};k.shadowRootOptions={...o.f.shadowRootOptions,delegatesFocus:!0},k.css=[a.f,s.f,i],(0,d.o)([(0,v.f)('input[type="checkbox"]')],k.prototype,"input",2),(0,d.o)([(0,b.f)()],k.prototype,"title",2),(0,d.o)([(0,b.f)({reflect:!0})],k.prototype,"name",2),(0,d.o)([(0,b.f)({reflect:!0})],k.prototype,"value",1),(0,d.o)([(0,b.f)({reflect:!0})],k.prototype,"size",2),(0,d.o)([(0,h.f)("size")],k.prototype,"handleSizeChange",1),(0,d.o)([(0,b.f)({type:Boolean})],k.prototype,"disabled",2),(0,d.o)([(0,b.f)({type:Boolean,attribute:!1})],k.prototype,"checked",1),(0,d.o)([(0,b.f)({type:Boolean,attribute:"checked",reflect:!0})],k.prototype,"defaultChecked",2),(0,d.o)([(0,b.f)({type:Boolean,reflect:!0})],k.prototype,"required",2),(0,d.o)([(0,b.f)({attribute:"hint"})],k.prototype,"hint",2),(0,d.o)([(0,b.f)({attribute:"with-hint",type:Boolean})],k.prototype,"withHint",2),(0,d.o)([(0,h.f)(["checked","defaultChecked"])],k.prototype,"handleStateChange",1),(0,d.o)([(0,h.f)("disabled",{waitUntilFirstUpdate:!0})],k.prototype,"handleDisabledChange",1),k=(0,d.o)([(0,f.f)("wa-switch")],k),k.disableWarning?.("change-in-update");var y=e.i(77900),C=e.i(71645),x=(0,y.f)({tagName:"wa-switch",elementClass:k,react:C,events:{onWaInvalid:"wa-invalid"},displayName:"WaSwitch"});e.i(59837),e.i(45812),e.s(["default",0,x],16631)}]);